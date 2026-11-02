import { useState } from "react";
import {
  CheckCircle2,
  RefreshCw
} from "lucide-react";

const INITIAL_NODES = [
  { service: "Authentication & Identity Provider", latency: "28ms", status: "Operational", region: "us-east-1", uptime: "99.99%", requests: "1.2M/day" },
  { service: "Appointment Scheduling Engine", latency: "34ms", status: "Operational", region: "us-east-1", uptime: "99.98%", requests: "840K/day" },
  { service: "Payment Processing & Webhook Worker", latency: "52ms", status: "Operational", region: "us-west-2", uptime: "99.95%", requests: "120K/day" },
  { service: "Email & Notification Dispatcher", latency: "45ms", status: "Operational", region: "us-east-1", uptime: "99.99%", requests: "320K/day" },
  { service: "Audit Log Streaming Aggregator", latency: "19ms", status: "Operational", region: "us-east-1", uptime: "100%", requests: "4.5M/day" }
];

export default function SystemMonitoringPage() {
  const [monitoringNodes] = useState(INITIAL_NODES);
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  return (
    <div className="space-y-6">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 text-white shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            System Monitoring
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Real-time infrastructure health, uptime tracking, database latency, and active service status.
          </p>
        </div>
        <button
          type="button"
          onClick={() => showToast("Health telemetry refreshed.")}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer shadow-2xs transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Telemetry</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-medium text-slate-500">System Status</span>
          <div className="text-xl font-bold text-emerald-600 mt-1 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            All Systems Operational
          </div>
          <span className="text-xs text-slate-400 mt-1 inline-block">99.98% 30-day uptime</span>
        </div>
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-medium text-slate-500">API Response Time</span>
          <div className="text-2xl font-bold text-slate-900 mt-1">42 ms</div>
          <span className="text-xs text-emerald-600 font-semibold mt-1 inline-block">-4ms vs last week</span>
        </div>
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-medium text-slate-500">Database Load</span>
          <div className="text-2xl font-bold text-slate-900 mt-1">18%</div>
          <span className="text-xs text-slate-500 mt-1 inline-block">PostgreSQL cluster normal</span>
        </div>
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-medium text-slate-500">Active Tenant Sessions</span>
          <div className="text-2xl font-bold text-blue-600 mt-1">1,482</div>
          <span className="text-xs text-slate-500 mt-1 inline-block">Peak concurrent users</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
        <h3 className="font-bold text-slate-900 text-sm">Cluster Service Mesh Status</h3>
        <div className="space-y-3">
          {monitoringNodes.map((node, i) => (
            <div key={i} className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <div>
                  <div className="font-semibold text-slate-900 text-xs">{node.service}</div>
                  <div className="text-[11px] text-slate-400 font-mono mt-0.5">{node.region} &bull; {node.requests}</div>
                </div>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <span className="font-mono text-slate-500">{node.latency}</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold text-[11px]">{node.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

