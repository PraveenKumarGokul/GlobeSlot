import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Building2,
  CalendarDays,
  Check,
  CircleHelp,
  CreditCard,
  Download,
  FileText,
  HardDrive,
  RotateCw,
  Users,
} from "lucide-react";
import PageHeader from "../../../components/common/PageHeader.jsx";
import paymentService from "../../../services/paymentService.js";
import tenantService from "../../../services/tenantService.js";

let razorpayScriptPromise;

function loadRazorpayCheckout() {
  if (window.Razorpay) return Promise.resolve();
  if (razorpayScriptPromise) return razorpayScriptPromise;

  razorpayScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      razorpayScriptPromise = null;
      reject(new Error("Razorpay checkout could not be loaded. Check your connection and try again."));
    };
    document.body.appendChild(script);
  });

  return razorpayScriptPromise;
}

function describePaymentMethod(payment) {
  if (!payment) return "No payment recorded";

  const method = String(payment.paymentMethod || "").toLowerCase();
  if (method === "card") {
    const cardName = payment.cardNetwork || "Card";
    return payment.cardLast4
      ? `${cardName} ending in ${payment.cardLast4}`
      : cardName;
  }

  const labels = {
    upi: "UPI",
    netbanking: "Net banking",
    wallet: "Wallet",
    emi: "EMI",
  };
  return labels[method] || (method ? statusLabel(method) : "Payment method recorded");
}

function billingErrorMessage(error, fallback) {
  const status = error?.response?.status;
  const serverMessage =
    error?.response?.data?.error?.message || error?.response?.data?.message || "";

  if (
    status === 401 ||
    /authorization header|bearer token|sign in again|token is required/i.test(serverMessage)
  ) {
    return "Your sign-in session needs to be refreshed. Please sign in again to view billing.";
  }

  return fallback;
}

function formatMoney(amount, currency = "INR") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(value) {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function statusLabel(status) {
  const normalized = String(status || "unknown").toLowerCase();
  return normalized.charAt(0).toUpperCase() + normalized.slice(1).replaceAll("_", " ");
}

function downloadPaymentRecord(payment) {
  const rows = [
    ["Payment reference", "Date", "Amount", "Currency", "Status"],
    [payment.id, payment.date, payment.amount, payment.currency, payment.status],
  ];
  const csvCell = (value) => '"' + String(value ?? "").replaceAll('"', '""') + '"';
  const content = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
  const file = new Blob([content], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "payment-" + payment.id + ".csv";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
function UsageMeter({ label, current, limit, icon: Icon }) {
  const percentage = limit ? Math.min((current / limit) * 100, 100) : 0;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="text-sm font-medium text-slate-600">{label}</p>
        </div>
        <p className="text-sm font-semibold text-slate-900">
          {current.toLocaleString()}{" "}
          <span className="text-slate-400">
            / {limit == null ? "No limit" : limit.toLocaleString()}
          </span>
        </p>
      </div>
      <div
        className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-label={`${label} usage`}
        aria-valuemin={0}
        aria-valuemax={limit ?? undefined}
        aria-valuenow={current}
      >
        <div
          className="h-full rounded-full bg-blue-600"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-slate-400">
        {limit == null
          ? "Usage limit is not set for this plan"
          : `${Math.max(limit - current, 0).toLocaleString()} remaining on this plan`}
      </p>
    </div>
  );
}

export default function BillingPage() {
  const navigate = useNavigate();
  const [paymentSearch, setPaymentSearch] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("All payments");
  const [billing, setBilling] = useState(null);
  const [plans, setPlans] = useState([]);
  const [checkoutReady, setCheckoutReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [plansError, setPlansError] = useState("");
  const [checkoutPlanId, setCheckoutPlanId] = useState("");
  const [paymentMessage, setPaymentMessage] = useState("");
  const [paymentError, setPaymentError] = useState("");

  const loadBilling = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    setPlansError("");
    const [billingResult, plansResult] = await Promise.allSettled([
      tenantService.getBilling(),
      paymentService.getPlans(),
    ]);

    const needsSignIn = [billingResult, plansResult].some(
      (result) => result.status === "rejected" && result.reason?.response?.status === 401,
    );

    if (needsSignIn) {
      setBilling(null);
      setPlans([]);
      setLoading(false);
      navigate("/login", { replace: true });
      return;
    }

    if (billingResult.status === "fulfilled" && billingResult.value.data) {
      setBilling(billingResult.value.data);
    } else {
      const error = billingResult.reason || new Error("Unexpected billing response.");
      setBilling(null);
      setLoadError(billingErrorMessage(error, "Could not load billing. Please refresh and try again."));
    }

    if (plansResult.status === "fulfilled") {
      setPlans(plansResult.value.data?.plans || []);
      setCheckoutReady(Boolean(plansResult.value.data?.checkoutReady));
    } else {
      const error = plansResult.reason;
      setPlans([]);
      setCheckoutReady(false);
      setPlansError(billingErrorMessage(error, "Could not load available plans. Please refresh and try again."));
    }

    setLoading(false);
  }, [navigate]);

  const startCheckout = async (selectedPlan) => {
    setCheckoutPlanId(selectedPlan.id);
    setPaymentMessage("");
    setPaymentError("");

    try {
      const response = await paymentService.createCheckout({ planId: selectedPlan.id });
      const checkout = response.data;

      if (checkout.status === "ACTIVE") {
        setPaymentMessage(`${checkout.planName} is now active for this workspace.`);
        setCheckoutPlanId("");
        await loadBilling();
        return;
      }

      await loadRazorpayCheckout();
      const razorpayCheckout = new window.Razorpay({
        key: checkout.keyId,
        amount: checkout.amount,
        currency: checkout.currency,
        name: "Globeslot",
        description: `${checkout.planName} plan · ${String(checkout.billingInterval).toLowerCase()}`,
        order_id: checkout.orderId,
        theme: { color: "#2563eb" },
        handler: async (paymentResponse) => {
          try {
            const verification = await paymentService.verifyPayment(paymentResponse);
            setPaymentMessage(`Payment confirmed. ${verification.data.planName} is active for this workspace.`);
            await loadBilling();
          } catch (error) {
            setPaymentError(
              error.response?.data?.error?.message ||
                error.response?.data?.message ||
                "Razorpay could not confirm this payment. Refresh billing before trying again.",
            );
          } finally {
            setCheckoutPlanId("");
          }
        },
        modal: { ondismiss: () => setCheckoutPlanId("") },
      });

      razorpayCheckout.on("payment.failed", (event) => {
        setPaymentError(
          event.error?.description || "The payment did not complete. You can try again.",
        );
        setCheckoutPlanId("");
      });
      razorpayCheckout.open();
    } catch (error) {
      setPaymentError(
        error.response?.data?.error?.message ||
          error.response?.data?.message ||
          error.message ||
          "Could not start checkout.",
      );
      setCheckoutPlanId("");
    }
  };

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) loadBilling();
    });
    return () => {
      active = false;
    };
  }, [loadBilling]);

  const subscription = billing?.subscription;
  const plan = subscription?.plan;
  const planName = plan?.name || "No active plan";
  const planPrice = Number(plan?.pricePaise || 0) / 100;
  const planCurrency = subscription?.payments?.[0]?.currency || "INR";
  const billingInterval = plan?.billingInterval || "MONTHLY";
  const nextPaymentDate = subscription?.currentPeriodEnd;
  const latestPaidPayment = (subscription?.payments || []).find(
    (payment) => String(payment.status).toUpperCase() === "PAID",
  );
  const paymentRecords = useMemo(() => {
    return (subscription?.payments || []).map((payment) => ({
      id: payment.providerPaymentId || payment.id,
      date: payment.paidAt,
      amount: Number(payment.amountPaise || 0) / 100,
      currency: payment.currency || "INR",
      status: payment.status,
    }));
  }, [subscription]);

  const usage = useMemo(() => {
    return [
      {
        label: "Team members",
        current: billing?.usage?.teamMembers?.current || 0,
        limit: billing?.usage?.teamMembers?.limit ?? null,
        icon: Users,
      },
      {
        label: "Branches",
        current: billing?.usage?.branches?.current || 0,
        limit: billing?.usage?.branches?.limit ?? null,
        icon: Building2,
      },
      {
        label: "Monthly bookings",
        current: billing?.usage?.monthlyBookings?.current || 0,
        limit: billing?.usage?.monthlyBookings?.limit ?? null,
        icon: CalendarDays,
      },
    ];
  }, [billing]);

  const visiblePayments = useMemo(() => {
    const query = paymentSearch.trim().toLowerCase();

    return paymentRecords.filter((payment) => {
      const matchesSearch = payment.id.toLowerCase().includes(query);
      const matchesStatus =
        paymentFilter === "All payments" ||
        statusLabel(payment.status) === paymentFilter;
      return matchesSearch && matchesStatus;
    });
  }, [paymentRecords, paymentSearch, paymentFilter]);

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 pb-8">
      <PageHeader
        title="Subscription & Billing"
        description="Review your plan, usage, payment method, and payment history."
      >
        <button
          type="button"
          onClick={loadBilling}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-blue-50 disabled:opacity-60 cursor-pointer"
        >
          <RotateCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          {loading ? "Refreshing…" : "Refresh billing"}
        </button>
      </PageHeader>

      {loadError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          <CircleHelp className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            <span className="font-semibold">Billing information could not be loaded.</span>{" "}
            {loadError}
          </p>
        </div>
      )}

      {(paymentMessage || paymentError || (!checkoutReady && plans.length > 0)) && (
        <div
          role={paymentError ? "alert" : "status"}
          className={`rounded-2xl border px-4 py-3 text-sm ${paymentError ? "border-rose-200 bg-rose-50 text-rose-800" : "border-blue-200 bg-blue-50 text-blue-800"}`}
        >
          {paymentError || paymentMessage ||
            "Checkout is not configured. Add the payment provider credentials to the backend .env file, then restart the backend."}
        </div>
      )}

      <section aria-label="Billing overview" className="tenant-admin-hero grid items-center gap-7 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 p-6 text-white shadow-xl shadow-blue-600/10 sm:p-8 md:grid-cols-[minmax(0,1fr)_auto] md:p-10">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-100">Current plan</p>
          <h2 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl md:text-4xl">{planName}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-blue-50 sm:text-base">Tools for managing your team, locations, and appointment schedule.</p>
          <p className="mt-5 text-3xl font-bold text-white">
            {subscription ? formatMoney(planPrice, planCurrency) : "—"}
            {subscription && <span className="ml-1 text-sm font-medium text-blue-100">/ {String(billingInterval).toLowerCase()}</span>}
          </p>
          <p className="mt-1 text-xs text-blue-100">{subscription ? "Billed " + String(billingInterval).toLowerCase() : "No subscription is linked to this workspace."}</p>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-2 xl:grid-cols-3" aria-label="Billing summary">
          <article className="grid min-w-24 content-start justify-items-start gap-1 rounded-xl border border-white/20 bg-white/10 p-3 sm:p-3.5">
            <Check className="h-4 w-4 text-blue-100" aria-hidden="true" />
            <strong className="mt-1 text-lg font-bold text-white sm:text-xl">{loading ? "—" : statusLabel(subscription?.status || "NOT_SUBSCRIBED")}</strong>
            <span className="text-[11px] font-medium text-blue-100">Plan status</span>
          </article>
          <article className="grid min-w-24 content-start justify-items-start gap-1 rounded-xl border border-white/20 bg-white/10 p-3 sm:p-3.5">
            <CalendarDays className="h-4 w-4 text-blue-100" aria-hidden="true" />
            <strong className="mt-1 text-lg font-bold text-white sm:text-xl">{subscription ? statusLabel(billingInterval) : "—"}</strong>
            <span className="text-[11px] font-medium text-blue-100">Billing period</span>
          </article>
          <article className="grid min-w-24 content-start justify-items-start gap-1 rounded-xl border border-white/20 bg-white/10 p-3 sm:p-3.5">
            <ArrowUpRight className="h-4 w-4 text-blue-100" aria-hidden="true" />
            <strong className="mt-1 text-base font-bold text-white sm:text-lg">{subscription && nextPaymentDate ? formatDate(nextPaymentDate) : "—"}</strong>
            <span className="text-[11px] font-medium text-blue-100">Next payment</span>
          </article>
        </div>
      </section>

      <article className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <CreditCard className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-medium text-slate-500">Last payment method</p>
            <h2 className="mt-0.5 font-semibold text-slate-900">{describePaymentMethod(latestPaidPayment)}</h2>
            <p className="mt-1 text-sm text-slate-500">{checkoutReady ? "Use an available plan below to open secure checkout." : "Checkout is not configured for this workspace."}</p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500 sm:min-w-48 sm:justify-end sm:border-0 sm:pt-0">
          <span>Payment provider</span>
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">{latestPaidPayment ? "Razorpay" : checkoutReady ? "Ready" : "Not configured"}</span>
        </div>
      </article>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-blue-600">
              Plan options
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">Choose a workspace plan</h2>
            <p className="mt-1 text-sm text-slate-500">
              Complete your payment securely to activate this workspace plan.
            </p>
          </div>
          <span className="text-xs text-slate-400">Plan period is paid up front; it does not renew automatically.</span>
        </div>

        {plansError ? (
          <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
            {plansError}
          </p>
        ) : plans.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center">
            <h3 className="font-semibold text-slate-800">No plans are available yet</h3>
            <p className="mt-1 text-sm text-slate-500">
              Ask your administrator to publish a plan before starting checkout.
            </p>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {plans.map((availablePlan) => {
              const isCurrentPlan = subscription?.planId === availablePlan.id;
              const features = Array.isArray(availablePlan.features)
                ? availablePlan.features
                : Object.entries(availablePlan.features || {})
                    .filter(([, enabled]) => Boolean(enabled))
                    .map(([feature]) => feature);

              return (
                <article key={availablePlan.id} className="flex flex-col rounded-2xl border border-slate-200 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{availablePlan.name}</h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {String(availablePlan.billingInterval).toLowerCase()} billing period
                      </p>
                    </div>
                    {isCurrentPlan && (
                      <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                        Current plan
                      </span>
                    )}
                  </div>

                  <p className="mt-5 text-3xl font-bold text-slate-900">
                    {formatMoney(Number(availablePlan.pricePaise || 0) / 100)}
                    <span className="ml-1 text-sm font-medium text-slate-500">
                      / {String(availablePlan.billingInterval).toLowerCase()}
                    </span>
                  </p>

                  <ul className="mt-4 flex-1 space-y-2 text-sm text-slate-600">
                    <li>{availablePlan.staffLimit} team members</li>
                    <li>{availablePlan.branchLimit} branches</li>
                    <li>
                      {availablePlan.monthlyBookingLimit == null
                        ? "No monthly booking limit"
                        : `${availablePlan.monthlyBookingLimit.toLocaleString()} bookings per month`}
                    </li>
                    {features.slice(0, 4).map((feature) => (
                      <li key={feature} className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                        {String(feature).replaceAll("_", " ")}
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => startCheckout(availablePlan)}
                    disabled={!checkoutReady || Boolean(checkoutPlanId)}
                    className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    {checkoutPlanId === availablePlan.id
                      ? "Opening Razorpay checkout…"
                      : isCurrentPlan
                        ? "Renew this plan"
                        : subscription
                          ? "Change to this plan"
                          : "Choose plan"}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section aria-labelledby="usage-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="usage-heading" className="text-lg font-bold text-slate-900">
              Plan usage
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              A quick look at what your plan includes.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
            <HardDrive className="h-3.5 w-3.5" aria-hidden="true" />
            Usage from this workspace
          </span>
        </div>
        {loadError ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
            Workspace usage is unavailable until billing data loads.
          </p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-3">
            {usage.map((item) => (
              <UsageMeter key={item.label} {...item} />
            ))}
          </div>
        )}
      </section>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-end sm:justify-between sm:px-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-blue-600">
              Billing history
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">Payment history</h2>
            <p className="mt-1 text-sm text-slate-500">
              Review captured subscription payments and export their details.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="sr-only" htmlFor="payment-search">
              Search payments
            </label>
            <input
              id="payment-search"
              value={paymentSearch}
              onChange={(event) => setPaymentSearch(event.target.value)}
              placeholder="Search payment reference"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            />
            <label className="sr-only" htmlFor="payment-filter">
              Filter payment records by status
            </label>
            <select
              id="payment-filter"
              value={paymentFilter}
              onChange={(event) => setPaymentFilter(event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-600 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            >
              <option>All payments</option>
              {[...new Set(paymentRecords.map((payment) => statusLabel(payment.status)))].map(
                (status) => (
                  <option key={status}>{status}</option>
                ),
              )}
            </select>
          </div>
        </div>

        {loadError ? (
          <div className="px-6 py-14 text-center">
            <FileText className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
            <h3 className="mt-3 font-semibold text-slate-800">Payment history unavailable</h3>
            <p className="mt-1 text-sm text-slate-500">
              Refresh billing to reload payment history.
            </p>
          </div>
        ) : visiblePayments.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <FileText className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
            <h3 className="mt-3 font-semibold text-slate-800">
              {paymentRecords.length ? "No payments found" : "No payments recorded yet"}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {paymentRecords.length
                ? "Try another payment reference or status."
                : "Payment history will appear here after a subscription payment is recorded."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-semibold">Payment reference</th>
                  <th className="px-6 py-3 font-semibold">Date</th>
                  <th className="px-6 py-3 font-semibold">Amount</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 text-right font-semibold">Export</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visiblePayments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-4 font-semibold text-slate-800">
                      <span className="inline-flex items-center gap-2">
                        <FileText className="h-4 w-4 text-slate-400" aria-hidden="true" />
                        {payment.id}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{formatDate(payment.date)}</td>
                    <td className="px-6 py-4 font-medium text-slate-700">
                      {formatMoney(payment.amount, payment.currency)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${String(payment.status).toUpperCase() === "PAID" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${String(payment.status).toUpperCase() === "PAID" ? "bg-emerald-500" : "bg-amber-500"}`}
                        />
                        {statusLabel(payment.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => downloadPaymentRecord(payment)}
                        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                        aria-label={`Export payment record ${payment.id}`}
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        Download
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="flex items-center justify-center gap-1.5 pb-2 text-xs text-slate-400">
        Need help with billing? Contact your workspace administrator.
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
      </p>
    </div>
  );
}
