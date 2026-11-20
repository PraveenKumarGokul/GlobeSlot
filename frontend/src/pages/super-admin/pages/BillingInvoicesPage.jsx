import { useState, useEffect, useCallback, useMemo } from "react";
import ThemedSelect from "../../../components/common/ThemedSelect.jsx";
import { tenantService } from "../../../services/tenantService.js";
import { useAuth } from "../../../hooks/useAuth.js";
import Pagination from "../components/Pagination.jsx";
import {
  CreditCard,
  Download,
  Plus,
  Receipt,
  Search,
  CheckCircle2,
  Clock,
  Printer,
  X,
  Loader2,
  History,
  FileText,
  Send,
} from "lucide-react";

const BILLING_STATUS_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "Paid", label: "Paid" },
  { value: "Pending Payment", label: "Pending Payment" },
];

const BILLING_CYCLE_OPTIONS = [
  { value: "ALL", label: "All Cycles" },
  { value: "Monthly", label: "Monthly" },
  { value: "Annual", label: "Annual" },
];

const INVOICE_PLAN_OPTIONS = [
  { value: "Enterprise", label: "Enterprise" },
  { value: "Pro", label: "Pro" },
  { value: "Starter", label: "Starter" },
];

const INVOICE_CYCLE_OPTIONS = [
  { value: "Monthly", label: "Monthly" },
  { value: "Annual", label: "Annual" },
];

export default function BillingInvoicesPage() {
  const { user } = useAuth();
  const isSuperAdmin = (user?.role || "").toUpperCase() === "SUPER_ADMIN";

  const [subscriptions, setSubscriptions] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [summaryData, setSummaryData] = useState(null);
  const [billingSearch, setBillingSearch] = useState("");
  const [billingCycleFilter, setBillingCycleFilter] = useState("ALL");
  const [billingStatusFilter, setBillingStatusFilter] = useState("ALL");
  const [billingPage, setBillingPage] = useState(1);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [settlingInvoiceId, setSettlingInvoiceId] = useState(null);
  const [sendingReceiptId, setSendingReceiptId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

  const [newInvoiceForm, setNewInvoiceForm] = useState({
    tenantName: "",
    businessId: "",
    plan: "Enterprise",
    amount: "499",
    billingCycle: "Monthly",
    notes: "",
  });

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  const fetchInvoicesData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await tenantService.getSuperAdminInvoices();
      const data = res?.data || {};
      const list = Array.isArray(data.invoices) ? data.invoices : [];
      setSubscriptions(list);
      if (data.summary) {
        setSummaryData(data.summary);
      }
      if (Array.isArray(data.tenants) && data.tenants.length > 0) {
        setTenants(data.tenants);
        setNewInvoiceForm((prev) => ({
          ...prev,
          tenantName: prev.tenantName || data.tenants[0].name,
          businessId: prev.businessId || data.tenants[0].businessId || "",
        }));
      }
    } catch (err) {
      showToast(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to load billing records.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const openPaymentHistory = async () => {
    setIsHistoryModalOpen(true);
    setIsLoadingHistory(true);
    try {
      const res = await tenantService.getSuperAdminPaymentHistory();
      setPaymentHistory(
        Array.isArray(res?.data?.payments) ? res.data.payments : [],
      );
    } catch (err) {
      setPaymentHistory([]);
      showToast(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to load payment history.",
      );
    } finally {
      setIsLoadingHistory(false);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(fetchInvoicesData);
  }, [fetchInvoicesData]);

  const invoiceTenantOptions = useMemo(() => {
    if (!tenants || tenants.length === 0) {
      return [{ value: "", label: "No registered organizations" }];
    }
    return tenants.map((t) => ({
      value: t.name,
      label: `${t.name} (${t.id})`,
    }));
  }, [tenants]);

  const handleExportSubscriptions = () => {
    if (!subscriptions || subscriptions.length === 0) {
      showToast("No invoice records to export.");
      return;
    }
    const csvHeader =
      "Invoice ID,Tenant Name,Domain,Contact,Plan,Billing Cycle,Amount (INR ₹),Payment Status,Renewal Date\n";
    const csvRows = filteredInvoices
      .map(
        (s) =>
          `"${s.invoiceNumber || s.id.replace("SUB", "INV")}","${s.tenantName}","${s.domain}","${s.contact}","${s.plan}","${s.billingCycle}",₹${s.amount},"${s.paymentStatus}","${s.renewalDate}"`,
      )
      .join("\n");
    const blob = new Blob([csvHeader + csvRows], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `invoices-export-${new Date().toISOString().slice(0, 10)}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("Invoices exported successfully as CSV!");
  };

  const renderPaymentStatusBadge = (status) => {
    if (status === "Paid") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          Paid
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200/60">
        <Clock className="w-3 h-3 text-amber-600" />
        Pending Payment
      </span>
    );
  };

  const handleGenerateInvoice = async (e) => {
    e.preventDefault();
    if (!isSuperAdmin) {
      showToast(
        "Access Denied: Super Admin privileges are required to issue invoices.",
      );
      return;
    }
    const selectedTenant = tenants.find(
      (t) => t.name === newInvoiceForm.tenantName,
    );
    const amountVal = parseFloat(newInvoiceForm.amount) || 0;
    if (amountVal <= 0) {
      showToast("Invoice amount must be greater than zero.");
      return;
    }

    setIsGenerating(true);
    try {
      const payload = {
        tenantName: newInvoiceForm.tenantName,
        businessId: selectedTenant?.businessId || undefined,
        plan: newInvoiceForm.plan,
        billingCycle: newInvoiceForm.billingCycle,
        amount: amountVal,
        notes: newInvoiceForm.notes,
      };
      const res = await tenantService.createSuperAdminInvoice(payload);
      const created = res?.data?.invoice;
      if (created) {
        setSubscriptions((prev) => [created, ...prev]);
      } else {
        await fetchInvoicesData();
      }
      setIsGenerateModalOpen(false);
      setNewInvoiceForm({
        tenantName: tenants[0]?.name || "",
        businessId: tenants[0]?.businessId || "",
        plan: "Enterprise",
        amount: "499",
        billingCycle: "Monthly",
        notes: "",
      });
      showToast(
        res?.data?.message ||
          `Invoice ${created?.invoiceNumber || created?.id} generated successfully!`,
      );
    } catch (err) {
      showToast(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to generate invoice.",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleMarkAsPaid = async (invId) => {
    if (!isSuperAdmin) {
      showToast(
        "Access Denied: Super Admin privileges are required to settle invoices.",
      );
      return;
    }
    setSettlingInvoiceId(invId);
    try {
      const res = await tenantService.markSuperAdminInvoicePaid(invId, {
        paymentMethod: "Super Admin Direct Settle",
      });
      const updated = res?.data?.invoice;
      setSubscriptions((prev) =>
        prev.map((s) =>
          s.id === invId || s.uuid === invId || s.invoiceNumber === invId
            ? {
                ...s,
                paymentStatus: "Paid",
                paidAt: updated?.paidAt || new Date().toISOString(),
              }
            : s,
        ),
      );
      if (
        selectedInvoice &&
        (selectedInvoice.id === invId ||
          selectedInvoice.uuid === invId ||
          selectedInvoice.invoiceNumber === invId)
      ) {
        setSelectedInvoice((prev) => ({
          ...prev,
          paymentStatus: "Paid",
          paidAt: updated?.paidAt || new Date().toISOString(),
        }));
      }
      showToast(res?.data?.message || "Invoice marked as Paid.");
    } catch (err) {
      showToast(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to settle payment.",
      );
    } finally {
      setSettlingInvoiceId(null);
    }
  };

  const handleSendReceipt = async (inv) => {
    if (!isSuperAdmin) {
      showToast(
        "Access Denied: Super Admin privileges are required to dispatch receipts.",
      );
      return;
    }
    const invId = inv.id || inv.uuid;
    setSendingReceiptId(invId);
    try {
      const res = await tenantService.sendSuperAdminInvoiceReceipt(invId);
      showToast(
        res?.data?.message ||
          `Digital receipt sent to ${inv.email || "tenant contact"}.`,
      );
    } catch (err) {
      showToast(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to dispatch receipt.",
      );
    } finally {
      setSendingReceiptId(null);
    }
  };

  const handleDownloadInvoice = async (inv) => {
    const invId = inv.id || inv.uuid;
    setDownloadingId(invId);
    try {
      const res = await tenantService.downloadSuperAdminInvoice(invId);
      const doc = res?.data?.printableDocument || res?.data?.invoice || inv;
      const dataStr =
        "data:text/json;charset=utf-8," +
        encodeURIComponent(JSON.stringify(doc, null, 2));
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute(
        "download",
        `invoice-${inv.invoiceNumber || inv.id || "statement"}.json`,
      );
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      showToast(`Invoice document downloaded.`);
    } catch (err) {
      showToast(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to download invoice document.",
      );
    } finally {
      setDownloadingId(null);
    }
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  const filteredInvoices = subscriptions.filter((sub) => {
    if (billingCycleFilter !== "ALL" && sub.billingCycle !== billingCycleFilter)
      return false;
    if (
      billingStatusFilter !== "ALL" &&
      sub.paymentStatus !== billingStatusFilter
    )
      return false;
    if (billingSearch.trim()) {
      const q = billingSearch.toLowerCase();
      return (
        (sub.tenantName && sub.tenantName.toLowerCase().includes(q)) ||
        (sub.id && sub.id.toLowerCase().includes(q)) ||
        (sub.invoiceNumber && sub.invoiceNumber.toLowerCase().includes(q)) ||
        (sub.id && sub.id.replace("SUB", "INV").toLowerCase().includes(q)) ||
        (sub.plan && sub.plan.toLowerCase().includes(q)) ||
        (sub.contact && sub.contact.toLowerCase().includes(q)) ||
        (sub.email && sub.email.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const totalBilled = useMemo(() => {
    if (
      summaryData?.totalBilled !== undefined &&
      !billingSearch &&
      billingCycleFilter === "ALL" &&
      billingStatusFilter === "ALL"
    ) {
      return summaryData.totalBilled;
    }
    return subscriptions.reduce(
      (acc, curr) =>
        acc + (Number(curr.amount) || Number(curr.totalAmount) || 0),
      0,
    );
  }, [
    subscriptions,
    summaryData,
    billingSearch,
    billingCycleFilter,
    billingStatusFilter,
  ]);

  const collectedRevenue = useMemo(() => {
    if (
      summaryData?.collectedRevenue !== undefined &&
      !billingSearch &&
      billingCycleFilter === "ALL" &&
      billingStatusFilter === "ALL"
    ) {
      return summaryData.collectedRevenue;
    }
    return subscriptions
      .filter((s) => s.paymentStatus === "Paid")
      .reduce(
        (acc, curr) =>
          acc + (Number(curr.amount) || Number(curr.totalAmount) || 0),
        0,
      );
  }, [
    subscriptions,
    summaryData,
    billingSearch,
    billingCycleFilter,
    billingStatusFilter,
  ]);

  const pendingAmount = useMemo(() => {
    if (
      summaryData?.pendingAmount !== undefined &&
      !billingSearch &&
      billingCycleFilter === "ALL" &&
      billingStatusFilter === "ALL"
    ) {
      return summaryData.pendingAmount;
    }
    return subscriptions
      .filter((s) => s.paymentStatus !== "Paid")
      .reduce(
        (acc, curr) =>
          acc + (Number(curr.amount) || Number(curr.totalAmount) || 0),
        0,
      );
  }, [
    subscriptions,
    summaryData,
    billingSearch,
    billingCycleFilter,
    billingStatusFilter,
  ]);

  const paidCount = useMemo(() => {
    if (
      summaryData?.paidCount !== undefined &&
      !billingSearch &&
      billingCycleFilter === "ALL" &&
      billingStatusFilter === "ALL"
    ) {
      return summaryData.paidCount;
    }
    return subscriptions.filter((s) => s.paymentStatus === "Paid").length;
  }, [
    subscriptions,
    summaryData,
    billingSearch,
    billingCycleFilter,
    billingStatusFilter,
  ]);

  const pendingCount = useMemo(() => {
    if (
      summaryData?.pendingCount !== undefined &&
      !billingSearch &&
      billingCycleFilter === "ALL" &&
      billingStatusFilter === "ALL"
    ) {
      return summaryData.pendingCount;
    }
    return subscriptions.filter((s) => s.paymentStatus !== "Paid").length;
  }, [
    subscriptions,
    summaryData,
    billingSearch,
    billingCycleFilter,
    billingStatusFilter,
  ]);

  const pageSize = 8;
  const totalPages = Math.ceil(filteredInvoices.length / pageSize) || 1;
  const paginatedInvoices = filteredInvoices.slice(
    (billingPage - 1) * pageSize,
    billingPage * pageSize,
  );

  return (
    <div className="super-billing space-y-6">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-xl animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {isGenerateModalOpen && (
        <div className="modal-backdrop-active super-billing-modal fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-md w-full p-6 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <Receipt className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    Create Manual Invoice
                  </h3>
                  <p className="text-xs text-slate-500">
                    Issue custom bill to tenant organization
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsGenerateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleGenerateInvoice} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Tenant Organization
                </label>
                <ThemedSelect
                  className="w-full"
                  buttonClassName="w-full"
                  value={newInvoiceForm.tenantName}
                  onChange={(val) => {
                    const matched = tenants.find((t) => t.name === val);
                    setNewInvoiceForm({
                      ...newInvoiceForm,
                      tenantName: val,
                      businessId: matched?.businessId || "",
                    });
                  }}
                  options={invoiceTenantOptions}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                    Plan Tier
                  </label>
                  <ThemedSelect
                    className="w-full"
                    buttonClassName="w-full"
                    value={newInvoiceForm.plan}
                    onChange={(val) =>
                      setNewInvoiceForm({ ...newInvoiceForm, plan: val })
                    }
                    options={INVOICE_PLAN_OPTIONS}
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                    Billing Cadence
                  </label>
                  <ThemedSelect
                    className="w-full"
                    buttonClassName="w-full"
                    value={newInvoiceForm.billingCycle}
                    onChange={(val) =>
                      setNewInvoiceForm({
                        ...newInvoiceForm,
                        billingCycle: val,
                      })
                    }
                    options={INVOICE_CYCLE_OPTIONS}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Invoice Amount (INR ₹)
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={newInvoiceForm.amount}
                  onChange={(e) =>
                    setNewInvoiceForm({
                      ...newInvoiceForm,
                      amount: e.target.value,
                    })
                  }
                  className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Optional Memo / Reference
                </label>
                <input
                  type="text"
                  value={newInvoiceForm.notes}
                  onChange={(e) =>
                    setNewInvoiceForm({
                      ...newInvoiceForm,
                      notes: e.target.value,
                    })
                  }
                  placeholder="e.g. Additional branch quota adjustment"
                  className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => setIsGenerateModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isGenerating}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs cursor-pointer disabled:opacity-60"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Issuing...</span>
                    </>
                  ) : (
                    <span>Issue Invoice</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedInvoice && (
        <div className="modal-backdrop-active super-billing-modal fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-2xl w-full p-6 sm:p-7 space-y-6 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-2xs">
                  <Receipt className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Invoice{" "}
                    {selectedInvoice.invoiceNumber ||
                      selectedInvoice.id.replace("SUB", "INV")}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Official billing statement &bull; Issued{" "}
                    {selectedInvoice.startDate || "Recent"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInvoice(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">
                  Invoice Date
                </span>
                <span className="font-semibold text-slate-800">
                  {selectedInvoice.startDate || "Recent"}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">
                  Due Date
                </span>
                <span className="font-semibold text-slate-800">
                  {selectedInvoice.renewalDate || "Net 30"}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Status</span>
                {renderPaymentStatusBadge(selectedInvoice.paymentStatus)}
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">
                  Total Due
                </span>
                <span className="font-bold text-slate-900 text-sm">
                  ₹
                  {Number(
                    selectedInvoice.totalAmount || selectedInvoice.amount || 0,
                  ).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
              <div className="p-4 rounded-xl border border-slate-200/80 space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Billed To
                </span>
                <div className="font-bold text-slate-900 text-sm">
                  {selectedInvoice.tenantName}
                </div>
                <div className="text-slate-600">
                  {selectedInvoice.contact || "Tenant Administrator"}
                </div>
                <div className="text-slate-500 font-mono text-[11px]">
                  {selectedInvoice.email}
                </div>
                <div className="text-blue-600 text-[11px] font-medium">
                  {selectedInvoice.domain}
                </div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200/80 space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Payment Method
                </span>
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-blue-600" />
                  <span>
                    {selectedInvoice.paymentMethod || "Corporate Card Settle"}
                  </span>
                </div>
                <div className="text-slate-500 text-[11px]">
                  Automatic renewal:{" "}
                  {selectedInvoice.autoRenew ? "Enabled" : "Disabled"}
                </div>
                <div className="text-slate-500 text-[11px]">
                  Verified Gateway Settlement Architecture
                </div>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-4 py-2.5">Description</th>
                    <th className="px-4 py-2.5">Cycle</th>
                    <th className="px-4 py-2.5 text-right">Qty</th>
                    <th className="px-4 py-2.5 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">
                        GlobeSlot {selectedInvoice.plan} Subscription
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Core appointment engine, multi-provider calendar,
                        automated notifications
                      </div>
                      {selectedInvoice.notes && (
                        <div className="text-[11px] text-slate-400 mt-1 italic">
                          Note: {selectedInvoice.notes}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {selectedInvoice.billingCycle}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600">1</td>
                    <td className="px-4 py-3 text-right font-bold text-slate-900">
                      ₹{Number(selectedInvoice.amount || 0).toLocaleString()}
                    </td>
                  </tr>
                </tbody>
                <tfoot className="bg-slate-50/50 border-t border-slate-200 font-semibold">
                  {Number(selectedInvoice.tax || 0) > 0 && (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-4 py-1.5 text-right text-slate-500 font-normal"
                      >
                        Estimated Tax:
                      </td>
                      <td className="px-4 py-1.5 text-right text-slate-700">
                        +₹{Number(selectedInvoice.tax).toLocaleString()}
                      </td>
                    </tr>
                  )}
                  {Number(selectedInvoice.discount || 0) > 0 && (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-4 py-1.5 text-right text-slate-500 font-normal"
                      >
                        Applied Discount:
                      </td>
                      <td className="px-4 py-1.5 text-right text-emerald-600">
                        -₹{Number(selectedInvoice.discount).toLocaleString()}
                      </td>
                    </tr>
                  )}
                  <tr>
                    <td
                      colSpan={3}
                      className="px-4 py-2.5 text-right text-slate-600"
                    >
                      Total Billed:
                    </td>
                    <td className="px-4 py-2.5 text-right font-bold text-slate-900 text-sm">
                      ₹
                      {Number(
                        selectedInvoice.totalAmount ||
                          selectedInvoice.amount ||
                          0,
                      ).toLocaleString()}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <div className="flex items-center gap-2 flex-wrap">
                {selectedInvoice.paymentStatus !== "Paid" && (
                  <button
                    type="button"
                    disabled={
                      settlingInvoiceId ===
                      (selectedInvoice.id || selectedInvoice.uuid)
                    }
                    onClick={() =>
                      handleMarkAsPaid(
                        selectedInvoice.id || selectedInvoice.uuid,
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer transition-colors shadow-2xs disabled:opacity-60"
                  >
                    {settlingInvoiceId ===
                    (selectedInvoice.id || selectedInvoice.uuid) ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Settling...</span>
                      </>
                    ) : (
                      <span>Mark as Paid</span>
                    )}
                  </button>
                )}
                <button
                  type="button"
                  disabled={
                    sendingReceiptId ===
                    (selectedInvoice.id || selectedInvoice.uuid)
                  }
                  onClick={() => handleSendReceipt(selectedInvoice)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer transition-colors shadow-2xs disabled:opacity-60"
                >
                  {sendingReceiptId ===
                  (selectedInvoice.id || selectedInvoice.uuid) ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Receipt</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={
                    downloadingId ===
                    (selectedInvoice.id || selectedInvoice.uuid)
                  }
                  onClick={() => handleDownloadInvoice(selectedInvoice)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100 text-xs font-semibold cursor-pointer transition-colors disabled:opacity-60"
                  title="Download Statement"
                >
                  {downloadingId ===
                  (selectedInvoice.id || selectedInvoice.uuid) ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Downloading...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handlePrintInvoice}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 text-xs font-semibold cursor-pointer transition-colors"
                  title="Print Invoice"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isHistoryModalOpen && (
        <div className="modal-backdrop-active super-billing-modal fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-3xl w-full p-6 space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  <History className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    Payment &amp; Gateway Transactions
                  </h3>
                  <p className="text-xs text-slate-500">
                    Live platform transaction ledger
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsHistoryModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isLoadingHistory ? (
              <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs text-slate-500">
                <Loader2 className="w-6 h-6 text-emerald-600 animate-spin" />
                <span>Loading gateway transactions...</span>
              </div>
            ) : paymentHistory.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                No recorded transaction history found.
              </div>
            ) : (
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="px-4 py-2.5">Reference ID</th>
                      <th className="px-4 py-2.5">Tenant Organization</th>
                      <th className="px-4 py-2.5">Tier</th>
                      <th className="px-4 py-2.5">Amount</th>
                      <th className="px-4 py-2.5">Method</th>
                      <th className="px-4 py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paymentHistory.map((item) => (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-50/60 transition-colors"
                      >
                        <td className="px-4 py-3 font-mono text-slate-900 font-medium">
                          {item.providerPaymentId || item.id.slice(0, 8)}
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-800">
                          {item.tenantName}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {item.planName}
                        </td>
                        <td className="px-4 py-3 font-bold text-slate-900">
                          ₹{Number(item.amount).toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-slate-500">
                          {item.paymentMethod || "Direct Gateway"}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex items-center justify-end pt-2">
              <button
                type="button"
                onClick={() => setIsHistoryModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Billing &amp; Invoices
          </h2>
          <p className="text-sm text-slate-500 mt-1 max-w-4xl leading-relaxed">
            Supervise multi-tenant payments, automated recurring invoices, and
            payment transactions across all registered clinic organizations.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={openPaymentHistory}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer shadow-2xs transition-all"
          >
            <History className="w-3.5 h-3.5 text-slate-500" />
            <span>Payment History</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (!isSuperAdmin) {
                showToast(
                  "Access Denied: Super Admin privileges required to generate invoices.",
                );
                return;
              }
              setIsGenerateModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Invoice</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500">
              Gross Billed
            </span>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              ₹{totalBilled.toLocaleString()}
            </div>
            <span className="text-xs text-emerald-600 font-semibold mt-0.5 block">
              Live Platform Ledger
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Receipt className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500">
              Collected Revenue
            </span>
            <div className="text-2xl font-bold text-emerald-600 mt-1">
              ₹{collectedRevenue.toLocaleString()}
            </div>
            <span className="text-xs text-slate-400 mt-0.5 block">
              {paidCount} settled invoices
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500">
              Pending Amount
            </span>
            <div className="text-2xl font-bold text-amber-600 mt-1">
              ₹{pendingAmount.toLocaleString()}
            </div>
            <span className="text-xs text-amber-600 font-semibold mt-0.5 block">
              {pendingCount} in grace period
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500">
              Collection Rate
            </span>
            <div className="text-2xl font-bold text-blue-600 mt-1">
              {totalBilled > 0
                ? Math.round((collectedRevenue / totalBilled) * 100)
                : 0}
              %
            </div>
            <span className="text-xs text-slate-400 mt-0.5 block">
              Payment conversion
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <CreditCard className="w-5 h-5" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={billingSearch}
              onChange={(e) => {
                setBillingSearch(e.target.value);
                setBillingPage(1);
              }}
              placeholder="Search invoice ID, organization, or contact..."
              className="w-full h-9 pl-9 pr-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div className="flex items-center justify-start md:justify-end gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <ThemedSelect
                value={billingStatusFilter}
                onChange={(val) => {
                  setBillingStatusFilter(val);
                  setBillingPage(1);
                }}
                options={BILLING_STATUS_OPTIONS}
                ariaLabel="Filter by payment status"
              />
            </div>

            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <ThemedSelect
                value={billingCycleFilter}
                onChange={(val) => {
                  setBillingCycleFilter(val);
                  setBillingPage(1);
                }}
                options={BILLING_CYCLE_OPTIONS}
                ariaLabel="Filter by billing cycle"
              />
            </div>
            <button
              type="button"
              onClick={handleExportSubscriptions}
              className="inline-flex h-9 items-center justify-center gap-1.5 px-3 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer shadow-2xs transition-all"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200/80 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-4 py-3">Invoice</th>
                <th className="px-4 py-3">Tenant Organization</th>
                <th className="px-4 py-3">Plan Tier</th>
                <th className="px-4 py-3">Cycle</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Payment Status</th>
                <th className="px-4 py-3">Due / Renewal</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="text-center py-12 text-slate-400 text-xs"
                  >
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                      <span>Loading verified billing records...</span>
                    </div>
                  </td>
                </tr>
              ) : paginatedInvoices.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="text-center py-12 text-slate-400 text-xs"
                  >
                    <div className="flex flex-col items-center justify-center gap-1.5">
                      <FileText className="w-6 h-6 text-slate-300" />
                      <p className="font-semibold text-slate-700">
                        No invoices found
                      </p>
                      <p className="text-slate-400">
                        No billing records matched your current query or
                        filters.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedInvoices.map((sub) => (
                  <tr
                    key={sub.id || sub.uuid}
                    className="hover:bg-slate-50/60 transition-colors"
                  >
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="font-mono font-bold text-slate-900">
                        {sub.invoiceNumber || sub.id.replace("SUB", "INV")}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                        {sub.startDate || "Recent"}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="font-semibold text-slate-900">
                        {sub.tenantName}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {sub.companyType || "—"}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                        {sub.plan}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap text-slate-600 font-medium">
                      {sub.billingCycle}
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap font-bold text-slate-900">
                      ₹
                      {Number(
                        sub.totalAmount || sub.amount || 0,
                      ).toLocaleString()}
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {renderPaymentStatusBadge(sub.paymentStatus)}
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap text-slate-500">
                      {sub.renewalDate || "Net 30"}
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedInvoice(sub)}
                          className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 cursor-pointer transition-colors"
                        >
                          View
                        </button>
                        {sub.paymentStatus !== "Paid" && (
                          <button
                            type="button"
                            disabled={
                              settlingInvoiceId === (sub.id || sub.uuid)
                            }
                            onClick={() => handleMarkAsPaid(sub.id || sub.uuid)}
                            className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 cursor-pointer transition-colors disabled:opacity-50"
                          >
                            {settlingInvoiceId === (sub.id || sub.uuid)
                              ? "Settling..."
                              : "Settle"}
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={downloadingId === (sub.id || sub.uuid)}
                          onClick={() => handleDownloadInvoice(sub)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 cursor-pointer transition-colors disabled:opacity-50"
                          title="Download Statement"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          page={billingPage}
          totalPages={totalPages}
          totalItems={filteredInvoices.length}
          pageSize={pageSize}
          itemLabel="invoices"
          onPageChange={setBillingPage}
        />
      </div>
    </div>
  );
}
