import { useState } from "react";
import ThemedSelect from "../components/ThemedSelect.jsx";
import {
  Layers,
  KeyRound,
  Search,
  Plus,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  ExternalLink,
  ShieldCheck,
  Activity,
  Check,
  X,
  Send,
  Lock,
  Cpu
} from "lucide-react";

const INITIAL_API_KEYS = [
  {
    id: "KEY-PROD-01",
    name: "Production Gateway Ingestion",
    maskedKey: "gs_live_••••••••••••94b2",
    fullKey: "gs_live_8f3a9d20c1e457b98214fa76b10294b2",
    environment: "Production",
    scopes: ["read:tenants", "write:appointments", "read:telemetry"],
    createdDate: "Sep 12, 2026",
    lastUsed: "4 mins ago",
    status: "Active"
  },
  {
    id: "KEY-DEV-02",
    name: "Staging Webhook Dispatcher",
    maskedKey: "gs_test_••••••••••••e819",
    fullKey: "gs_test_1c4b7899a03f4211bcde55412999e819",
    environment: "Staging",
    scopes: ["read:all", "write:notifications"],
    createdDate: "Oct 05, 2026",
    lastUsed: "2 hours ago",
    status: "Active"
  },
  {
    id: "KEY-REPORT-03",
    name: "External BI Analytics Exporter",
    maskedKey: "gs_live_••••••••••••33f1",
    fullKey: "gs_live_3345fa9910cbe44a7281bc90184433f1",
    environment: "Production",
    scopes: ["read:analytics", "read:audit_logs"],
    createdDate: "Aug 20, 2026",
    lastUsed: "1 day ago",
    status: "Active"
  }
];

const CONNECTED_PLATFORMS = [
  {
    id: "int_firebase",
    name: "Firebase Authentication",
    category: "Identity & Security",
    status: "Operational",
    latency: "42ms",
    description: "Cloud identity verification, JWT issuing, and OAuth session tokens."
  },
  {
    id: "int_stripe",
    name: "Stripe Billing & Subscriptions",
    category: "Payments",
    status: "Operational",
    latency: "88ms",
    description: "Automated recurring billing, card processing, and merchant payouts."
  },
  {
    id: "int_twilio",
    name: "Twilio SMS & Messaging",
    category: "Communications",
    status: "Operational",
    latency: "115ms",
    description: "Multi-tenant appointment reminders and SMS verification codes."
  },
  {
    id: "int_sendgrid",
    name: "SendGrid Email Infrastructure",
    category: "Email Services",
    status: "Operational",
    latency: "64ms",
    description: "Transactional notifications, tenant invitations, and password resets."
  }
];

const INITIAL_WEBHOOKS = [
  {
    id: "WH-01",
    endpoint: "https://api.globeslot.com/v1/webhooks/billing",
    events: ["subscription.renewed", "invoice.payment_succeeded"],
    status: "Active",
    successRate: "99.8%"
  },
  {
    id: "WH-02",
    endpoint: "https://telemetry.globeslot.io/events/tenants",
    events: ["tenant.created", "tenant.suspended"],
    status: "Active",
    successRate: "100%"
  }
];

export default function IntegrationsPage() {
  const [activeTab, setActiveTab] = useState("API_KEYS");
  const [apiKeys, setApiKeys] = useState(INITIAL_API_KEYS);
  const [webhooks] = useState(INITIAL_WEBHOOKS);
  const [revealedKeys, setRevealedKeys] = useState({});
  const [isCreateKeyModalOpen, setIsCreateKeyModalOpen] = useState(false);
  const [newKeyForm, setNewKeyForm] = useState({
    name: "",
    environment: "Production",
    scopes: ["read:tenants", "read:appointments"]
  });
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  const toggleKeyReveal = (id) => {
    setRevealedKeys((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    showToast("Copied to clipboard.");
  };

  const handleCreateKey = (e) => {
    e.preventDefault();
    if (!newKeyForm.name.trim()) {
      showToast("Key name is required.");
      return;
    }

    const randomHash = Math.random().toString(36).substring(2, 10) + Math.random().toString(36).substring(2, 10);
    const prefix = newKeyForm.environment === "Production" ? "gs_live_" : "gs_test_";
    const fullKey = prefix + randomHash;
    const maskedKey = `${prefix}••••••••••••${randomHash.slice(-4)}`;

    const created = {
      id: `KEY-${Math.floor(100 + Math.random() * 900)}`,
      name: newKeyForm.name.trim(),
      environment: newKeyForm.environment,
      maskedKey,
      fullKey,
      scopes: newKeyForm.scopes,
      createdDate: "Just now",
      lastUsed: "Never",
      status: "Active"
    };

    setApiKeys([created, ...apiKeys]);
    setIsCreateKeyModalOpen(false);
    setNewKeyForm({
      name: "",
      environment: "Production",
      scopes: ["read:tenants", "read:appointments"]
    });
    showToast(`Generated API key: ${created.name}`);
  };

  const handleRevokeKey = (id) => {
    setApiKeys((prev) => prev.filter((k) => k.id !== id));
    showToast("API key revoked permanently.");
  };

  return (
    <div className="space-y-6">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 bg-slate-900 text-white rounded-xl shadow-2xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Integrations & API Management</h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage developer API keys, outbound event webhooks, and core platform microservice integrations.
          </p>
        </div>
        <button
          onClick={() => setIsCreateKeyModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold shadow-2xs hover:shadow-xs transition-all active:scale-98 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Generate API Key</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Active API Keys</span>
            <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
              <KeyRound className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{apiKeys.length}</span>
            <span className="text-[11px] font-semibold text-emerald-600">Provisioned</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">With active rate limits</p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Connected Services</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{CONNECTED_PLATFORMS.length}</span>
            <span className="text-[11px] font-semibold text-blue-600">100% Up</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Core cloud integrations</p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Active Webhooks</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{webhooks.length}</span>
            <span className="text-[11px] font-semibold text-emerald-600">99.9% Delivery</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Outbound event listeners</p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">API Throughput</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Cpu className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">4.2k</span>
            <span className="text-[11px] font-semibold text-purple-600">Req / hr</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Platform ingress traffic</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab("API_KEYS")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "API_KEYS"
                ? "bg-brand-50 text-brand-700 shadow-2xs"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            API Credentials ({apiKeys.length})
          </button>
          <button
            onClick={() => setActiveTab("PLATFORMS")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "PLATFORMS"
                ? "bg-brand-50 text-brand-700 shadow-2xs"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            Connected Services ({CONNECTED_PLATFORMS.length})
          </button>
          <button
            onClick={() => setActiveTab("WEBHOOKS")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "WEBHOOKS"
                ? "bg-brand-50 text-brand-700 shadow-2xs"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            Webhooks & Events ({webhooks.length})
          </button>
        </div>

        {activeTab === "API_KEYS" && (
          <div className="overflow-x-auto min-h-[300px]">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-5 py-3.5">Key Identity</th>
                  <th className="px-5 py-3.5">Token Secret</th>
                  <th className="px-5 py-3.5">Scopes</th>
                  <th className="px-5 py-3.5">Environment</th>
                  <th className="px-5 py-3.5">Last Used</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {apiKeys.map((key) => {
                  const isRevealed = !!revealedKeys[key.id];
                  return (
                    <tr key={key.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-slate-900">{key.name}</div>
                        <div className="text-[11px] text-slate-400">{key.id} • Created {key.createdDate}</div>
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2 font-mono text-[11px]">
                          <span className="p-1 px-2 rounded-md bg-slate-100 text-slate-700">
                            {isRevealed ? key.fullKey : key.maskedKey}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleKeyReveal(key.id)}
                            className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                            title={isRevealed ? "Hide token" : "Show token"}
                          >
                            {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(key.fullKey)}
                            className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                            title="Copy token"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {key.scopes.map((scope, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded text-[10px] font-mono bg-blue-50 text-blue-700 border border-blue-100"
                            >
                              {scope}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            key.environment === "Production"
                              ? "bg-purple-50 text-purple-700 border border-purple-200/50"
                              : "bg-amber-50 text-amber-700 border border-amber-200/50"
                          }`}
                        >
                          {key.environment}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-slate-500">{key.lastUsed}</td>

                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleRevokeKey(key.id)}
                          className="p-1.5 rounded-lg border border-slate-200 text-rose-500 hover:bg-rose-50 text-xs cursor-pointer"
                          title="Revoke Key"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "PLATFORMS" && (
          <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            {CONNECTED_PLATFORMS.map((platform) => (
              <div
                key={platform.id}
                className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white transition-all space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-900">{platform.name}</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/50">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    {platform.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{platform.description}</p>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-400">
                  <span>Category: {platform.category}</span>
                  <span className="font-mono text-emerald-600">{platform.latency}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "WEBHOOKS" && (
          <div className="overflow-x-auto min-h-[300px]">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-5 py-3.5">Endpoint URL</th>
                  <th className="px-5 py-3.5">Subscribed Events</th>
                  <th className="px-5 py-3.5">Delivery Rate</th>
                  <th className="px-5 py-3.5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {webhooks.map((wh) => (
                  <tr key={wh.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-3.5 font-mono text-[11px] text-slate-800">{wh.endpoint}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {wh.events.map((e, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-100 text-slate-700"
                          >
                            {e}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-emerald-600">{wh.successRate}</td>
                    <td className="px-5 py-3.5 text-center">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/50">
                        {wh.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isCreateKeyModalOpen && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Generate API Key</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Provision an automated service credential with customized operational scopes.
                </p>
              </div>
              <button
                onClick={() => setIsCreateKeyModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateKey} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Key Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Telemetry Stream Processor"
                  value={newKeyForm.name}
                  onChange={(e) => setNewKeyForm({ ...newKeyForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Target Environment</label>
                <ThemedSelect
                  value={newKeyForm.environment}
                  onChange={(val) => setNewKeyForm({ ...newKeyForm, environment: val })}
                  options={[
                    { value: "Production", label: "Production (gs_live_...)" },
                    { value: "Staging", label: "Staging (gs_test_...)" }
                  ]}
                  className="w-full"
                  buttonClassName="w-full justify-between"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateKeyModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold shadow-2xs cursor-pointer"
                >
                  Generate Key
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

