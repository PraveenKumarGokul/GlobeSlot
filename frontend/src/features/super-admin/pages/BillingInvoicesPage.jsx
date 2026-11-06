import { useState } from "react";
import ThemedSelect from "../components/ThemedSelect.jsx";
import {
  CreditCard,
  Download,
  Plus,
  Receipt,
  Search,
  CheckCircle2,
  Clock,
  Printer,
  X
} from "lucide-react";

const initialSubscriptions = [
  {
    id: "SUB-9104",
    tenantId: "TEN-8841",
    tenantName: "Wellness Health",
    domain: "wellnesshealth.globeslot.io",
    contact: "Dr. Evelyn Reed",
    email: "evelyn@wellnesshealth.com",
    plan: "Enterprise",
    billingCycle: "Monthly",
    amount: 499,
    paymentStatus: "Paid",
    subscriptionStatus: "Active",
    startDate: "Oct 14, 2025",
    renewalDate: "Nov 14, 2026",
    paymentMethod: "Mastercard ending in 4118",
    autoRenew: true
  },
  {
    id: "SUB-9088",
    tenantId: "TEN-8835",
    tenantName: "Studio North",
    domain: "studionorth.globeslot.io",
    contact: "Marcus Vance",
    email: "marcus@studionorth.design",
    plan: "Pro",
    billingCycle: "Annual",
    amount: 1490,
    paymentStatus: "Paid",
    subscriptionStatus: "Active",
    startDate: "Oct 11, 2025",
    renewalDate: "Oct 11, 2027",
    paymentMethod: "Visa ending in 8820",
    autoRenew: true
  },
  {
    id: "SUB-9072",
    tenantId: "TEN-8828",
    tenantName: "Horizon Dental",
    domain: "horizondental.globeslot.io",
    contact: "Dr. Clara Thorne",
    email: "clara@horizondental.org",
    plan: "Pro",
    billingCycle: "Monthly",
    amount: 149,
    paymentStatus: "Pending Payment",
    subscriptionStatus: "Active",
    startDate: "Oct 25, 2025",
    renewalDate: "Nov 25, 2026",
    paymentMethod: "Invoice Due Net 15",
    autoRenew: true
  },
  {
    id: "SUB-9065",
    tenantId: "TEN-8812",
    tenantName: "Atlas Consulting",
    domain: "atlasconsulting.globeslot.io",
    contact: "Julian Drake",
    email: "julian@atlasconsulting.io",
    plan: "Enterprise",
    billingCycle: "Monthly",
    amount: 499,
    paymentStatus: "Pending Payment",
    subscriptionStatus: "Active",
    startDate: "Sep 29, 2025",
    renewalDate: "Nov 29, 2026",
    paymentMethod: "Visa ending in 9931 (Failed)",
    autoRenew: true
  },
  {
    id: "SUB-9051",
    tenantId: "TEN-8804",
    tenantName: "Bloom Wellness",
    domain: "bloomwellness.globeslot.io",
    contact: "Maya Patel",
    email: "maya@bloomwellness.com",
    plan: "Starter",
    billingCycle: "Monthly",
    amount: 49,
    paymentStatus: "Paid",
    subscriptionStatus: "Trial",
    startDate: "Oct 20, 2026",
    renewalDate: "Nov 04, 2026",
    paymentMethod: "Trial Card Auth",
    autoRenew: true
  },
  {
    id: "SUB-9040",
    tenantId: "TEN-8796",
    tenantName: "Apex Legal Solutions",
    domain: "apexlegal.globeslot.io",
    contact: "Robert Sterling",
    email: "r.sterling@apexlegal.com",
    plan: "Enterprise",
    billingCycle: "Annual",
    amount: 4990,
    paymentStatus: "Paid",
    subscriptionStatus: "Active",
    startDate: "Oct 02, 2025",
    renewalDate: "Oct 02, 2027",
    paymentMethod: "Corporate ACH Wire",
    autoRenew: true
  },
  {
    id: "SUB-9022",
    tenantId: "TEN-8781",
    tenantName: "Nimbus Cloud Systems",
    domain: "nimbuscloud.globeslot.io",
    contact: "Elena Rostova",
    email: "elena@nimbuscloud.tech",
    plan: "Enterprise",
    billingCycle: "Monthly",
    amount: 499,
    paymentStatus: "Paid",
    subscriptionStatus: "Active",
    startDate: "Sep 18, 2025",
    renewalDate: "Nov 18, 2026",
    paymentMethod: "Mastercard ending in 1092",
    autoRenew: true
  },
  {
    id: "SUB-9008",
    tenantId: "TEN-8765",
    tenantName: "Pinecrest Veterinary",
    domain: "pinecrestvet.globeslot.io",
    contact: "Dr. Nathan Cole",
    email: "n.cole@pinecrestvet.org",
    plan: "Pro",
    billingCycle: "Monthly",
    amount: 149,
    paymentStatus: "Paid",
    subscriptionStatus: "Active",
    startDate: "Sep 05, 2025",
    renewalDate: "Nov 05, 2026",
    paymentMethod: "Visa ending in 3341",
    autoRenew: true
  }
];

const initialTenants = [
  { id: "TEN-8841", name: "Wellness Health" },
  { id: "TEN-8835", name: "Studio North" },
  { id: "TEN-8828", name: "Horizon Dental" },
  { id: "TEN-8812", name: "Atlas Consulting" },
  { id: "TEN-8804", name: "Bloom Wellness" },
  { id: "TEN-8796", name: "Apex Legal Solutions" },
  { id: "TEN-8781", name: "Nimbus Cloud Systems" },
  { id: "TEN-8765", name: "Pinecrest Veterinary" }
];

const BILLING_STATUS_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "Paid", label: "Paid" },
  { value: "Pending Payment", label: "Pending Payment" }
];

const BILLING_CYCLE_OPTIONS = [
  { value: "ALL", label: "All Cycles" },
  { value: "Monthly", label: "Monthly" },
  { value: "Annual", label: "Annual" }
];

const INVOICE_PLAN_OPTIONS = [
  { value: "Enterprise", label: "Enterprise" },
  { value: "Pro", label: "Pro" },
  { value: "Starter", label: "Starter" }
];

const INVOICE_CYCLE_OPTIONS = [
  { value: "Monthly", label: "Monthly" },
  { value: "Annual", label: "Annual" }
];

export default function BillingInvoicesPage() {
  const [subscriptions, setSubscriptions] = useState(initialSubscriptions);
  const [tenants] = useState(initialTenants);
  const [billingSearch, setBillingSearch] = useState("");
  const [billingCycleFilter, setBillingCycleFilter] = useState("ALL");
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [billingStatusFilter, setBillingStatusFilter] = useState("ALL");
  const [billingPage, setBillingPage] = useState(1);
  const [toastMessage, setToastMessage] = useState("");
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [newInvoiceForm, setNewInvoiceForm] = useState({
    tenantName: "Wellness Health",
    plan: "Enterprise",
    amount: "499",
    billingCycle: "Monthly",
    notes: ""
  });

  const invoiceTenantOptions = tenants.map((t) => ({
    value: t.name,
    label: `${t.name} (${t.id})`
  }));

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  const handleExportSubscriptions = () => {
    const csvHeader =
      "Invoice ID,Tenant Name,Domain,Contact,Plan,Billing Cycle,Amount,Payment Status,Renewal Date\n";
    const csvRows = subscriptions
      .map(
        (s) =>
          `"${s.id.replace('SUB', 'INV')}","${s.tenantName}","${s.domain}","${s.contact}","${s.plan}","${s.billingCycle}",${s.amount},"${s.paymentStatus}","${s.renewalDate}"`,
      )
      .join("\n");
    const blob = new Blob([csvHeader + csvRows], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `invoices-export-${new Date().toISOString().slice(0, 10)}.csv`);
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

const handleGenerateInvoice = (e) => {
      e.preventDefault();
      const amountVal = parseFloat(newInvoiceForm.amount) || 0;
      const newInv = {
        id: `SUB-${Math.floor(9200 + Math.random() * 800)}`,
        tenantId: "TEN-CUSTOM",
        tenantName: newInvoiceForm.tenantName,
        domain: `${newInvoiceForm.tenantName.toLowerCase().replace(/\s+/g, '')}.globeslot.io`,
        contact: "Administrative Contact",
        email: "billing@tenant.com",
        plan: newInvoiceForm.plan,
        billingCycle: newInvoiceForm.billingCycle,
        amount: amountVal,
        paymentStatus: "Pending Payment",
        subscriptionStatus: "Active",
        startDate: "Nov 02, 2026",
        renewalDate: "Dec 02, 2026",
        seatsUsed: 10,
        seatsLimit: 50,
        storageUsedGB: 5,
        storageLimitGB: 100,
        paymentMethod: "Awaiting Payment Method",
        autoRenew: true
      };
      setSubscriptions([newInv, ...subscriptions]);
      setIsGenerateModalOpen(false);
      setNewInvoiceForm({
        tenantName: "Wellness Health",
        plan: "Enterprise",
        amount: "499",
        billingCycle: "Monthly",
        notes: ""
      });
      showToast(`Invoice ${newInv.id.replace('SUB', 'INV')} generated successfully!`);
    };

    const handleMarkAsPaid = (invId) => {
      setSubscriptions(
        subscriptions.map((s) => (s.id === invId ? { ...s, paymentStatus: "Paid" } : s))
      );
      if (selectedInvoice?.id === invId) {
        setSelectedInvoice({ ...selectedInvoice, paymentStatus: "Paid" });
      }
      showToast("Invoice marked as Paid.");
    };

    const handleSendReceipt = (inv) => {
      showToast(`Digital receipt sent to ${inv.email || 'tenant contact'}.`);
    };

    const handlePrintInvoice = () => {
      window.print();
    };

    const filteredInvoices = subscriptions.filter((sub) => {
      if (billingCycleFilter !== "ALL" && sub.billingCycle !== billingCycleFilter) return false;
      if (billingStatusFilter !== "ALL" && sub.paymentStatus !== billingStatusFilter) return false;
      if (billingSearch.trim()) {
        const q = billingSearch.toLowerCase();
        return (
          sub.tenantName.toLowerCase().includes(q) ||
          sub.id.toLowerCase().includes(q) ||
          sub.id.replace('SUB', 'INV').toLowerCase().includes(q) ||
          sub.plan.toLowerCase().includes(q) ||
          (sub.contact && sub.contact.toLowerCase().includes(q))
        );
      }
      return true;
    });

    const totalBilled = subscriptions.reduce((acc, curr) => acc + (curr.amount || 0), 0);
    const collectedRevenue = subscriptions
      .filter((s) => s.paymentStatus === "Paid")
      .reduce((acc, curr) => acc + (curr.amount || 0), 0);
    const pendingAmount = subscriptions
      .filter((s) => s.paymentStatus !== "Paid")
      .reduce((acc, curr) => acc + (curr.amount || 0), 0);
    const paidCount = subscriptions.filter((s) => s.paymentStatus === "Paid").length;
    const pendingCount = subscriptions.filter((s) => s.paymentStatus !== "Paid").length;

    const pageSize = 8;
    const totalPages = Math.ceil(filteredInvoices.length / pageSize) || 1;
    const paginatedInvoices = filteredInvoices.slice((billingPage - 1) * pageSize, billingPage * pageSize);

    return (
      <div className="space-y-6">
        {toastMessage && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-xl animate-in fade-in slide-in-from-bottom-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}
        {isGenerateModalOpen && (
          <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-md w-full p-6 space-y-5 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                    <Receipt className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Create Manual Invoice</h3>
                    <p className="text-xs text-slate-500">Issue custom bill to tenant organization</p>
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
                  <label className="text-xs font-semibold text-slate-700 block mb-1.5">Tenant Organization</label>
                  <ThemedSelect
                    className="w-full"
                    buttonClassName="w-full"
                    value={newInvoiceForm.tenantName}
                    onChange={(val) => setNewInvoiceForm({ ...newInvoiceForm, tenantName: val })}
                    options={invoiceTenantOptions}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1.5">Plan Tier</label>
                    <ThemedSelect
                      className="w-full"
                      buttonClassName="w-full"
                      value={newInvoiceForm.plan}
                      onChange={(val) => setNewInvoiceForm({ ...newInvoiceForm, plan: val })}
                      options={INVOICE_PLAN_OPTIONS}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1.5">Billing Cadence</label>
                    <ThemedSelect
                      className="w-full"
                      buttonClassName="w-full"
                      value={newInvoiceForm.billingCycle}
                      onChange={(val) => setNewInvoiceForm({ ...newInvoiceForm, billingCycle: val })}
                      options={INVOICE_CYCLE_OPTIONS}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1.5">Invoice Amount (USD)</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={newInvoiceForm.amount}
                    onChange={(e) => setNewInvoiceForm({ ...newInvoiceForm, amount: e.target.value })}
                    className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1.5">Optional Memo / Reference</label>
                  <input
                    type="text"
                    value={newInvoiceForm.notes}
                    onChange={(e) => setNewInvoiceForm({ ...newInvoiceForm, notes: e.target.value })}
                    placeholder="e.g. Additional branch quota adjustment"
                    className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsGenerateModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs cursor-pointer"
                  >
                    Issue Invoice
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {selectedInvoice && (
          <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-2xl w-full p-6 sm:p-7 space-y-6 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-2xs">
                    <Receipt className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">Invoice {selectedInvoice.id.replace('SUB', 'INV')}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Official billing statement &bull; Issued Nov 01, 2026</p>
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
                  <span className="text-slate-400 block text-[11px]">Invoice Date</span>
                  <span className="font-semibold text-slate-800">{selectedInvoice.startDate || 'Oct 14, 2026'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Due Date</span>
                  <span className="font-semibold text-slate-800">{selectedInvoice.renewalDate}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Status</span>
                  {renderPaymentStatusBadge(selectedInvoice.paymentStatus)}
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Total Due</span>
                  <span className="font-bold text-slate-900 text-sm">${selectedInvoice.amount.toLocaleString()}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
                <div className="p-4 rounded-xl border border-slate-200/80 space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Billed To</span>
                  <div className="font-bold text-slate-900 text-sm">{selectedInvoice.tenantName}</div>
                  <div className="text-slate-600">{selectedInvoice.contact || 'Tenant Administrator'}</div>
                  <div className="text-slate-500 font-mono text-[11px]">{selectedInvoice.email}</div>
                  <div className="text-blue-600 text-[11px] font-medium">{selectedInvoice.domain}</div>
                </div>

                <div className="p-4 rounded-xl border border-slate-200/80 space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Payment Method</span>
                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-blue-600" />
                    <span>{selectedInvoice.paymentMethod || 'Visa ending in 4242'}</span>
                  </div>
                  <div className="text-slate-500 text-[11px]">Automatic renewal: {selectedInvoice.autoRenew ? 'Enabled' : 'Disabled'}</div>
                  <div className="text-slate-500 text-[11px]">Processed through Stripe Connect Gateway</div>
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
                        <div className="font-semibold text-slate-900">GlobeSlot {selectedInvoice.plan} Subscription</div>
                        <div className="text-[11px] text-slate-500">Core appointment engine, multi-provider calendar, automated notifications</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{selectedInvoice.billingCycle}</td>
                      <td className="px-4 py-3 text-right text-slate-600">1</td>
                      <td className="px-4 py-3 text-right font-bold text-slate-900">${selectedInvoice.amount.toLocaleString()}</td>
                    </tr>
                  </tbody>
                  <tfoot className="bg-slate-50/50 border-t border-slate-200 font-semibold">
                    <tr>
                      <td colSpan={3} className="px-4 py-2.5 text-right text-slate-600">Total Billed:</td>
                      <td className="px-4 py-2.5 text-right font-bold text-slate-900 text-sm">${selectedInvoice.amount.toLocaleString()}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  {selectedInvoice.paymentStatus !== "Paid" && (
                    <button
                      type="button"
                      onClick={() => handleMarkAsPaid(selectedInvoice.id)}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer transition-colors shadow-2xs"
                    >
                      Mark as Paid
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleSendReceipt(selectedInvoice)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer transition-colors"
                  >
                    Send Receipt
                  </button>
                  <button
                    type="button"
                    onClick={handlePrintInvoice}
                    className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer transition-colors"
                    title="Print Invoice"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedInvoice(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                >
                  Done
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
            <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
              Supervise multi-tenant payments, automated recurring invoices, tax receipts, and payment transactions across all registered clinic organizations.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={handleExportSubscriptions}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer shadow-2xs transition-all"
            >
              <Download className="w-4 h-4 text-slate-500" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setIsGenerateModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Invoice</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
            <div>
              <span className="text-xs font-medium text-slate-500">Gross Billed</span>
              <div className="text-2xl font-bold text-slate-900 mt-1">${totalBilled.toLocaleString()}</div>
              <span className="text-xs text-emerald-600 font-semibold mt-0.5 block">+14.2% vs last month</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Receipt className="w-5 h-5" />
            </div>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
            <div>
              <span className="text-xs font-medium text-slate-500">Collected Revenue</span>
              <div className="text-2xl font-bold text-emerald-600 mt-1">${collectedRevenue.toLocaleString()}</div>
              <span className="text-xs text-slate-400 mt-0.5 block">{paidCount} settled invoices</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
            <div>
              <span className="text-xs font-medium text-slate-500">Pending Amount</span>
              <div className="text-2xl font-bold text-amber-600 mt-1">${pendingAmount.toLocaleString()}</div>
              <span className="text-xs text-amber-600 font-semibold mt-0.5 block">{pendingCount} in grace period</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
            <div>
              <span className="text-xs font-medium text-slate-500">Collection Rate</span>
              <div className="text-2xl font-bold text-blue-600 mt-1">
                {totalBilled > 0 ? Math.round((collectedRevenue / totalBilled) * 100) : 100}%
              </div>
              <span className="text-xs text-slate-400 mt-0.5 block">Payment conversion</span>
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

            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <span className="text-[11px] font-semibold text-slate-400 uppercase">Status:</span>
                <ThemedSelect
                  value={billingStatusFilter}
                  onChange={(val) => {
                    setBillingStatusFilter(val);
                    setBillingPage(1);
                  }}
                  options={BILLING_STATUS_OPTIONS}
                />
              </div>

              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <span className="text-[11px] font-semibold text-slate-400 uppercase">Cycle:</span>
                <ThemedSelect
                  value={billingCycleFilter}
                  onChange={(val) => {
                    setBillingCycleFilter(val);
                    setBillingPage(1);
                  }}
                  options={BILLING_CYCLE_OPTIONS}
                />
              </div>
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
                {paginatedInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-12 text-slate-400 text-xs">
                      No invoices found matching the current filters.
                    </td>
                  </tr>
                ) : (
                  paginatedInvoices.map((sub) => (
                    <tr key={sub.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="font-mono font-bold text-slate-900">{sub.id.replace('SUB', 'INV')}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">{sub.startDate || 'Oct 2026'}</div>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="font-semibold text-slate-900">{sub.tenantName}</div>
                        <div className="text-[11px] text-slate-400 font-mono mt-0.5">{sub.domain}</div>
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
                        ${sub.amount.toLocaleString()}
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {renderPaymentStatusBadge(sub.paymentStatus)}
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap text-slate-500">
                        {sub.renewalDate}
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
                              onClick={() => handleMarkAsPaid(sub.id)}
                              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 cursor-pointer transition-colors"
                            >
                              Settle
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
            <div>
              Showing {paginatedInvoices.length} of {filteredInvoices.length} invoices
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={billingPage <= 1}
                onClick={() => setBillingPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed font-medium cursor-pointer"
              >
                Previous
              </button>
              <span className="font-semibold text-slate-700">
                Page {billingPage} of {totalPages}
              </span>
              <button
                type="button"
                disabled={billingPage >= totalPages}
                onClick={() => setBillingPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed font-medium cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  
}
