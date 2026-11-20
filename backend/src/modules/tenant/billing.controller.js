const prisma = require("../../lib/prisma");
const razorpay = require("./razorpay.service");
const { recordTenantActivity } = require("./activity-log");
function requestError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function periodEnd(startDate, interval) {
  const months = interval === "YEARLY" ? 12 : 1;
  const targetMonth = startDate.getUTCMonth() + months;
  const firstOfTargetMonth = new Date(
    Date.UTC(startDate.getUTCFullYear(), targetMonth, 1),
  );
  const lastDay = new Date(
    Date.UTC(
      firstOfTargetMonth.getUTCFullYear(),
      firstOfTargetMonth.getUTCMonth() + 1,
      0,
    ),
  ).getUTCDate();

  firstOfTargetMonth.setUTCDate(Math.min(startDate.getUTCDate(), lastDay));
  firstOfTargetMonth.setUTCHours(
    startDate.getUTCHours(),
    startDate.getUTCMinutes(),
    startDate.getUTCSeconds(),
    startDate.getUTCMilliseconds(),
  );
  return firstOfTargetMonth;
}

async function getPlans(req, res, next) {
  try {
    const records = await prisma.plan.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        pricePaise: true,
        billingInterval: true,
        staffLimit: true,
        branchLimit: true,
        monthlyBookingLimit: true,
        features: true,
      },
      orderBy: [{ pricePaise: "asc" }, { name: "asc" }],
    });

    const plans = records.map((plan) => {
      const meta = plan.features && typeof plan.features === "object" && !Array.isArray(plan.features)
        ? plan.features
        : {};
      const monthlyPrice = plan.pricePaise / 100;
      const annualPrice = Number(meta.annualPrice ?? monthlyPrice * 10);
      return { ...plan, monthlyPrice, annualPrice, annualPricePaise: Math.round(annualPrice * 100) };
    });

    const checkoutReady = Boolean(
      process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET,
    );
    res.json({ plans, checkoutReady, checkoutMode: "RAZORPAY_TEST" });
  } catch (error) {
    next(error);
  }
}

async function activatePlan(businessId, plan, billingInterval = plan.billingInterval) {
  const now = new Date();
  const end = periodEnd(now, billingInterval);

  return prisma.$transaction(async (tx) => {
    const current = await tx.subscription.findFirst({
      where: {
        businessId,
        status: { in: ["ACTIVE", "TRIALING"] },
      },
      orderBy: { currentPeriodEnd: "desc" },
    });

    const subscription = current
      ? await tx.subscription.update({
          where: { id: current.id },
          data: {
            planId: plan.id,
            billingInterval,
            status: "ACTIVE",
            currentPeriodStart: now,
            currentPeriodEnd: end,
            cancelAtPeriodEnd: false,
          },
        })
      : await tx.subscription.create({
          data: {
            businessId,
            planId: plan.id,
            billingInterval,
            status: "ACTIVE",
            currentPeriodStart: now,
            currentPeriodEnd: end,
          },
        });

    return subscription;
  });
}

async function createCheckout(req, res, next) {
  try {
    const { planId } = req.body || {};
    if (typeof planId !== "string" || !planId.trim()) {
      throw requestError(400, "Choose a valid plan to continue.");
    }

    const plan = await prisma.plan.findFirst({
      where: { id: planId, isActive: true },
    });
    if (!plan) throw requestError(404, "That plan is not available.");
    const requestedInterval = String(req.body?.billingInterval || plan.billingInterval).toUpperCase();
    if (!["MONTHLY", "YEARLY"].includes(requestedInterval)) {
      throw requestError(400, "Choose monthly or yearly billing to continue.");
    }
    const meta = plan.features && typeof plan.features === "object" && !Array.isArray(plan.features)
      ? plan.features
      : {};
    const monthlyPricePaise = plan.pricePaise;
    const annualPricePaise = Math.round(Number(meta.annualPrice ?? (monthlyPricePaise / 100) * 10) * 100);
    const amountPaise = requestedInterval === "YEARLY" ? annualPricePaise : monthlyPricePaise;
    if (!Number.isSafeInteger(amountPaise) || amountPaise < 0) {
      throw requestError(400, "The selected plan has an invalid price.");
    }

    if (amountPaise === 0) {
      const subscription = await activatePlan(req.tenant.business.id, plan, requestedInterval);
      await recordTenantActivity(prisma, req, {
        action: "ACTIVATED", entityType: "SUBSCRIPTION", entityId: subscription.id,
        summary: `Activated the ${plan.name} plan.`, details: { planId: plan.id, amountPaise: 0, billingInterval: requestedInterval },
      });
      return res.json({ status: "ACTIVE", planName: plan.name });
    }
    razorpay.getCredentials();

    const checkout = await prisma.planCheckout.create({
      data: {
        businessId: req.tenant.business.id,
        planId: plan.id,
        billingInterval: requestedInterval,
        amountPaise,
      },
    });
    try {
      const order = await razorpay.createOrder({
        amount: checkout.amountPaise,
        currency: checkout.currency,
        receipt: checkout.id,
        notes: {
          businessId: checkout.businessId,
          planId: checkout.planId,
          checkoutId: checkout.id,
        },
      });

      await prisma.planCheckout.update({
        where: { id: checkout.id },
        data: { providerOrderId: order.id },
      });
      await recordTenantActivity(prisma, req, {
        action: "CHECKOUT_STARTED", entityType: "BILLING_CHECKOUT", entityId: checkout.id,
        summary: `Started ${requestedInterval.toLowerCase()} checkout for the ${plan.name} plan.`, details: { planId: plan.id, orderId: order.id, amountPaise: checkout.amountPaise, billingInterval: requestedInterval },
      });

      return res.status(201).json({
        orderId: order.id,
        amount: order.amount,
        amountPaise: checkout.amountPaise,
        currency: checkout.currency,
        planName: plan.name,
        billingInterval: checkout.billingInterval,
        keyId: process.env.RAZORPAY_KEY_ID,
        checkoutMode: "RAZORPAY_TEST",
      });
    } catch (error) {
      await prisma.$transaction(async (tx) => {
        await tx.planCheckout.update({ where: { id: checkout.id }, data: { status: "FAILED" } });
        await recordTenantActivity(tx, req, {
          action: "CHECKOUT_FAILED", entityType: "BILLING_CHECKOUT", entityId: checkout.id,
          summary: `Checkout setup failed for the ${plan.name} plan.`, details: { planId: plan.id },
        });
      });
      throw error;
    }
  } catch (error) {
    next(error);
  }
}

async function verifyRazorpayCheckout(req, res, next) {
  try {
    const {
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
    } = req.body || {};
    if (
      typeof orderId !== "string" ||
      !/^order_[A-Za-z0-9]+$/.test(orderId) ||
      typeof paymentId !== "string" ||
      !/^pay_[A-Za-z0-9]+$/.test(paymentId)
    ) {
      throw requestError(400, "Razorpay returned an incomplete payment response.");
    }

    const checkout = await prisma.planCheckout.findFirst({
      where: {
        providerOrderId: orderId,
        businessId: req.tenant.business.id,
      },
      include: { plan: true },
    });
    if (!checkout) throw requestError(404, "This checkout does not belong to your workspace.");

    if (checkout.status === "PAID") {
      return res.json({ status: "PAID", planName: checkout.plan.name });
    }
    if (checkout.status !== "PENDING") {
      return res.json({ status: checkout.status, planName: checkout.plan.name });
    }

    if (!razorpay.verifyCheckoutSignature(orderId, paymentId, signature)) {
      throw requestError(400, "Razorpay payment verification failed. No plan changes were made.");
    }

    const payment = await razorpay.fetchPayment(paymentId);
    if (
      payment.order_id !== orderId ||
      Number(payment.amount) !== checkout.amountPaise ||
      payment.currency !== checkout.currency
    ) {
      throw requestError(400, "Razorpay payment details do not match this workspace checkout.");
    }
    if (payment.status === "failed") {
      await prisma.$transaction(async (tx) => {
        await tx.planCheckout.update({ where: { id: checkout.id }, data: { status: "FAILED" } });
        await recordTenantActivity(tx, req, {
          action: "PAYMENT_FAILED", entityType: "BILLING_CHECKOUT", entityId: checkout.id,
          summary: `Payment failed for the ${checkout.plan.name} plan.`, details: { planId: checkout.planId, orderId, paymentId },
        });
      });
      return res.json({ status: "FAILED", planName: checkout.plan.name });
    }
    if (payment.status !== "captured" || payment.captured !== true) {
      throw requestError(409, "Razorpay has not confirmed a captured payment yet. Refresh billing shortly.");
    }

    const paidAt = payment.created_at
      ? new Date(Number(payment.created_at) * 1000)
      : new Date();
    const paymentMethod = String(payment.method || "").toLowerCase() || null;
    const cardLast4 = /^\d{4}$/.test(String(payment.card?.last4 || ""))
      ? String(payment.card.last4)
      : null;
    const cardNetwork = paymentMethod === "card"
      ? String(payment.card?.network || "") || null
      : null;

    await prisma.$transaction(async (tx) => {
      const alreadyRecorded = await tx.subscriptionPayment.findUnique({
        where: { providerPaymentId: paymentId },
        include: { subscription: { select: { businessId: true } } },
      });
      if (alreadyRecorded) {
        if (alreadyRecorded.subscription.businessId !== req.tenant.business.id) {
          throw requestError(409, "This Razorpay payment has already been recorded for another workspace.");
        }
        if (alreadyRecorded.providerOrderId !== orderId) {
          throw requestError(409, "This Razorpay payment is already linked to a different checkout.");
        }
        await tx.planCheckout.update({
          where: { id: checkout.id },
          data: { status: "PAID" },
        });
        const billingPeriodEnd = periodEnd(paidAt, checkout.billingInterval);
        await tx.invoice.upsert({
          where: { invoiceNumber: `INV-${paymentId}` },
          create: {
            invoiceNumber: `INV-${paymentId}`,
            businessId: req.tenant.business.id,
            subscriptionId: alreadyRecorded.subscriptionId,
            planName: checkout.plan.name,
            billingCycle: checkout.billingInterval === "YEARLY" ? "Annual" : "Monthly",
            amount: checkout.amountPaise / 100,
            tax: 0,
            discount: 0,
            totalAmount: checkout.amountPaise / 100,
            currency: checkout.currency,
            paymentStatus: "PAID",
            paymentMethod,
            paidAt,
            dueDate: billingPeriodEnd,
            periodStart: paidAt,
            periodEnd: billingPeriodEnd,
            notes: `Tenant plan payment ${paymentId}`,
          },
          update: {},
        });
        return;
      }

      const periodEndAt = periodEnd(paidAt, checkout.billingInterval);
      const current = await tx.subscription.findFirst({
        where: {
          businessId: req.tenant.business.id,
          status: { in: ["ACTIVE", "TRIALING"] },
        },
        orderBy: { currentPeriodEnd: "desc" },
      });

      const subscription = current
        ? await tx.subscription.update({
            where: { id: current.id },
            data: {
              planId: checkout.planId,
              billingInterval: checkout.billingInterval,
              status: "ACTIVE",
              currentPeriodStart: paidAt,
              currentPeriodEnd: periodEndAt,
              cancelAtPeriodEnd: false,
            },
          })
        : await tx.subscription.create({
            data: {
              businessId: req.tenant.business.id,
              planId: checkout.planId,
              billingInterval: checkout.billingInterval,
              status: "ACTIVE",
              currentPeriodStart: paidAt,
              currentPeriodEnd: periodEndAt,
            },
          });

      await tx.subscriptionPayment.create({
        data: {
          subscriptionId: subscription.id,
          providerPaymentId: paymentId,
          providerOrderId: orderId,
          amountPaise: checkout.amountPaise,
          currency: checkout.currency,
          status: "PAID",
          paidAt,
          paymentMethod,
          cardLast4,
          cardNetwork,
        },
      });

      await tx.invoice.upsert({
        where: { invoiceNumber: `INV-${paymentId}` },
        create: {
          invoiceNumber: `INV-${paymentId}`,
          businessId: req.tenant.business.id,
          subscriptionId: subscription.id,
          planName: checkout.plan.name,
          billingCycle: checkout.billingInterval === "YEARLY" ? "Annual" : "Monthly",
          amount: checkout.amountPaise / 100,
          tax: 0,
          discount: 0,
          totalAmount: checkout.amountPaise / 100,
          currency: checkout.currency,
          paymentStatus: "PAID",
          paymentMethod,
          paidAt,
          dueDate: periodEndAt,
          periodStart: paidAt,
          periodEnd: periodEndAt,
          notes: `Tenant plan payment ${paymentId}`,
        },
        update: {},
      });

      await tx.planCheckout.update({
        where: { id: checkout.id },
        data: { status: "PAID" },
      });
      await recordTenantActivity(tx, req, {
        action: "PAYMENT_CONFIRMED", entityType: "SUBSCRIPTION", entityId: subscription.id,
        summary: `Payment confirmed for the ${checkout.plan.name} plan.`,
        details: { planId: checkout.planId, orderId, paymentId, amountPaise: checkout.amountPaise, paymentMethod },
      });
    });

    return res.json({
      status: "PAID",
      planName: checkout.plan.name,
      paymentMethod,
    });
  } catch (error) {
    next(error);
  }
}

async function cancelCheckout(req, res, next) {
  try {
    const orderId = req.params.orderId;
    if (typeof orderId !== "string" || !/^order_[A-Za-z0-9]+$/.test(orderId)) {
      throw requestError(400, "Choose a valid checkout to cancel.");
    }
    const checkout = await prisma.planCheckout.findFirst({
      where: { providerOrderId: orderId, businessId: req.tenant.business.id },
      include: { plan: { select: { name: true } } },
    });
    if (!checkout) throw requestError(404, "Checkout not found in this workspace.");
    if (checkout.status === "PAID") throw requestError(409, "A paid checkout cannot be cancelled.");
    if (checkout.status === "FAILED") return res.json({ status: "FAILED", orderId });
    if (checkout.cancelledAt) return res.json({ status: "CANCELLED", orderId });

    const paymentsResponse = await razorpay.fetchOrderPayments(orderId);
    const payments = Array.isArray(paymentsResponse.items) ? paymentsResponse.items : [];
    if (payments.some((payment) => ["authorized", "captured"].includes(payment.status))) {
      throw requestError(409, "A payment is in progress for this checkout. Verify its final status before cancelling.");
    }
    if (payments.length && payments.every((payment) => payment.status === "failed")) {
      await prisma.$transaction(async (tx) => {
        await tx.planCheckout.update({ where: { id: checkout.id }, data: { status: "FAILED" } });
        await recordTenantActivity(tx, req, {
          action: "PAYMENT_FAILED", entityType: "BILLING_CHECKOUT", entityId: checkout.id,
          summary: `Payment failed for the ${checkout.plan.name} plan.`, details: { planId: checkout.planId, orderId },
        });
      });
      return res.json({ status: "FAILED", orderId });
    }
    if (payments.some((payment) => !["failed", "refunded"].includes(payment.status))) {
      throw requestError(409, "Razorpay has a payment in progress. Try again after its status is final.");
    }

    await prisma.$transaction(async (tx) => {
      await tx.planCheckout.update({ where: { id: checkout.id }, data: { cancelledAt: new Date() } });
      await recordTenantActivity(tx, req, {
        action: "CHECKOUT_CANCELLED", entityType: "BILLING_CHECKOUT", entityId: checkout.id,
        summary: `Cancelled checkout for the ${checkout.plan.name} plan.`, details: { planId: checkout.planId, orderId },
      });
    });
    return res.json({ status: "CANCELLED", orderId });
  } catch (error) {
    return next(error);
  }
}

module.exports = { createCheckout, getPlans, verifyRazorpayCheckout, cancelCheckout };
