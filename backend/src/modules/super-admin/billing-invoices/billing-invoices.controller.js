const billingInvoicesService = require("./billing-invoices.service");

async function getInvoices(req, res, next) {
  try {
    const data = await billingInvoicesService.getInvoices(req.query);
    res.json(data);
  } catch (error) {
    next(error);
  }
}

async function getInvoiceById(req, res, next) {
  try {
    const invoice = await billingInvoicesService.getInvoiceById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ error: "Invoice not found" });
    }
    res.json({ invoice });
  } catch (error) {
    next(error);
  }
}

async function createInvoice(req, res, next) {
  try {
    const invoice = await billingInvoicesService.createInvoice(req.body);
    res.status(201).json({ invoice, message: `Invoice ${invoice.invoiceNumber} generated successfully` });
  } catch (error) {
    next(error);
  }
}

async function markAsPaid(req, res, next) {
  try {
    const invoice = await billingInvoicesService.markAsPaid(req.params.id, req.body);
    res.json({ invoice, message: "Invoice marked as Paid" });
  } catch (error) {
    next(error);
  }
}

async function sendReceipt(req, res, next) {
  try {
    const result = await billingInvoicesService.sendReceipt(req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function downloadInvoice(req, res, next) {
  try {
    const document = await billingInvoicesService.downloadInvoice(req.params.id);
    res.json(document);
  } catch (error) {
    next(error);
  }
}

async function getPaymentHistory(req, res, next) {
  try {
    const history = await billingInvoicesService.getPaymentHistory(req.query);
    res.json({ payments: history });
  } catch (error) {
    next(error);
  }
}

async function updateInvoiceStatus(req, res, next) {
  try {
    const invoice = await billingInvoicesService.updateInvoiceStatus(req.params.id, req.body);
    res.json({ invoice, message: `Invoice status updated to ${invoice.paymentStatus}` });
  } catch (error) {
    next(error);
  }
}

async function getOutstandingBalances(req, res, next) {
  try {
    const result = await billingInvoicesService.getOutstandingBalances();
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function getOverdueInvoices(req, res, next) {
  try {
    const invoices = await billingInvoicesService.getOverdueInvoices();
    res.json({ invoices, count: invoices.length });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getInvoices,
  getInvoiceById,
  createInvoice,
  markAsPaid,
  updateInvoiceStatus,
  getOutstandingBalances,
  getOverdueInvoices,
  sendReceipt,
  downloadInvoice,
  getPaymentHistory
};

