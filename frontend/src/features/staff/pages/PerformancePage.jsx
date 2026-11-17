import ThemedSelect from "../../super-admin/components/ThemedSelect.jsx";
import { useState, useEffect, useCallback } from "react";
import {
  TrendingUp,
  CheckCircle2,
  Clock,
  CalendarCheck,
  Users,
  Award,
  ArrowUpRight,
  Sparkles,
  BarChart3,
  ShieldCheck,
  Info,
  X,
  Target,
  Activity,
  Layers,
  Loader2,
} from "lucide-react";
import staffService from "../../../services/staffService.js";

const ICON_MAP = {
  CalendarCheck,
  CheckCircle2,
  Clock,
  Users,
};

export default function PerformancePage() {
  const [timeframe, setTimeframe] = useState("This Month");
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);

  const [kpiCards, setKpiCards] = useState([
    {
      title: "Service Volume",
      value: "0",
      change: "+0% vs last period",
      isPositive: true,
      caption: "Completed appointments",
      iconName: "CalendarCheck",
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      statusClass: "bg-blue-50 text-blue-700 border-blue-200",
    },
    {
      title: "Completion Rate",
      value: "—",
      change: "+0% vs benchmark",
      isPositive: true,
      caption: "0 of 0 scheduled bookings",
      iconName: "CheckCircle2",
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      statusClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    {
      title: "Schedule Punctuality",
      value: "—",
      change: "+0.5% on-time starts",
      isPositive: true,
      caption: "Schedule adherence score",
      iconName: "Clock",
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      statusClass: "bg-amber-50 text-amber-700 border-amber-200",
    },
    {
      title: "Client Retention",
      value: "0.0%",
      change: "+0% repeat bookings",
      isPositive: true,
      caption: "Clients returning within period",
      iconName: "Users",
      iconBg: "bg-purple-50",
      iconColor: "text-purple-600",
      statusClass: "bg-purple-50 text-purple-700 border-purple-200",
    },
  ]);

  const [monthlyData, setMonthlyData] = useState([]);
  const [weeklyBreakdown, setWeeklyBreakdown] = useState([]);
  const [serviceDistribution, setServiceDistribution] = useState([]);

  const fetchPerformance = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await staffService.getPerformance({ timeframe });
      const data = res?.data || res;
      if (data) {
        if (Array.isArray(data.kpiCards) && data.kpiCards.length > 0) {
          setKpiCards(data.kpiCards);
        }
        if (Array.isArray(data.monthlyData)) {
          setMonthlyData(data.monthlyData);
        }
        if (Array.isArray(data.weeklyBreakdown)) {
          setWeeklyBreakdown(data.weeklyBreakdown);
        }
        if (Array.isArray(data.serviceDistribution)) {
          setServiceDistribution(data.serviceDistribution);
        }
      }
    } catch (err) {
      setFeedback({
        type: "warning",
        message: err?.response?.data?.error?.message || err?.message || "Failed to load performance metrics.",
      });
    } finally {
      setIsLoading(false);
    }
  }, [timeframe]);

  useEffect(() => {
    fetchPerformance();
  }, [fetchPerformance]);

  const maxMonthlyAppointments = Math.max(
    1,
    ...monthlyData.map((m) => m.appointments || 0),
    10
  );

  const maxWeeklySessions = Math.max(
    1,
    ...weeklyBreakdown.map((w) => w.sessions || 0),
    10
  );

  return (
    <div className="staff-performance space-y-6 sm:space-y-7">
      {feedback && (
        <div
          className={`p-4 rounded-xl border text-xs sm:text-sm flex items-center justify-between shadow-2xs transition-all ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-blue-50 border-blue-200 text-blue-800"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Info className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-1 rounded hover:bg-black/5 cursor-pointer"
            aria-label="Dismiss feedback"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            My Performance Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
            Visual graphs and quantitative trends tracking appointment velocity, completion rates, and operational efficiency.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <ThemedSelect
            value={timeframe}
            onChange={(val) => setTimeframe(val)}
            options={[
              { value: "This Week", label: "This Week" },
              { value: "This Month", label: "This Month" },
              { value: "Last 3 Months", label: "Last 3 Months" },
              { value: "Year to Date", label: "Year to Date" },
            ]}
            buttonClassName="h-9 w-38 justify-between text-xs font-semibold"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card, idx) => {
          const Icon = ICON_MAP[card.iconName] || CalendarCheck;
          return (
            <div
              key={idx}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {card.title}
                  </p>
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
                    {isLoading ? "..." : card.value}
                  </h3>
                </div>
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg} ${card.iconColor}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-blue-600" />
                <span>Monthly Appointment Volume & Trajectory</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Session volume delivered month-over-month compared against target capacity.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 font-medium text-slate-600">
                <span className="w-3 h-3 rounded-sm bg-blue-600 inline-block" />
                <span>Completed Sessions</span>
              </span>
              <span className="flex items-center gap-1.5 font-medium text-slate-600">
                <span className="w-3 h-3 rounded-sm bg-slate-200 inline-block" />
                <span>Capacity Headroom</span>
              </span>
            </div>
          </div>

          {isLoading ? (
            <div className="h-64 flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            </div>
          ) : monthlyData.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-400 text-xs">
              <BarChart3 className="w-8 h-8 text-slate-300 mb-1" />
              <span>No monthly appointment records found.</span>
            </div>
          ) : (
            <div className="h-64 flex items-end justify-between gap-3 sm:gap-6 pt-6 pb-2 px-2">
              {monthlyData.map((item, idx) => {
                const heightPercent = Math.round(
                  ((item.appointments || 0) / maxMonthlyAppointments) * 100
                );
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                    <span className="text-[11px] font-bold text-slate-800 opacity-0 group-hover:opacity-100 transition-opacity">
                      {item.appointments}
                    </span>
                    <div className="w-full max-w-[42px] bg-slate-100 rounded-t-xl overflow-hidden flex flex-col justify-end h-full">
                      <div
                        className="bg-blue-600 group-hover:bg-blue-700 transition-all rounded-t-xl w-full"
                        style={{ height: `${Math.max(4, heightPercent)}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-slate-600">
                      {item.month}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-slate-400 block">Avg. Monthly Volume</span>
              <span className="text-sm font-bold text-slate-900 mt-0.5 block">
                {monthlyData.length > 0
                  ? (
                      monthlyData.reduce((acc, m) => acc + (m.appointments || 0), 0) /
                      monthlyData.length
                    ).toFixed(1)
                  : "0"}{" "}
                Bookings
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Peak Performance</span>
              <span className="text-sm font-bold text-emerald-600 mt-0.5 block">
                {Math.max(0, ...monthlyData.map((m) => m.appointments || 0))} Sessions
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Quarterly Growth</span>
                  <span className="text-sm font-bold text-blue-600 mt-0.5 block">
                    {monthlyData.length > 1 && monthlyData.at(-2).appointments > 0
                      ? `${(((monthlyData.at(-1).appointments - monthlyData.at(-2).appointments) / monthlyData.at(-2).appointments) * 100).toFixed(1)}%`
                      : "—"}
                  </span>
            </div>
            <div>
              <span className="text-slate-400 block">Capacity Target</span>
              <span className="text-sm font-bold text-slate-900 mt-0.5 block">Not configured</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-600" />
              <span>Service Distribution</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Breakdown across assigned service categories.
            </p>
          </div>

          {isLoading ? (
            <div className="h-48 flex items-center justify-center">
              <Loader2 className="w-5 h-5 animate-spin text-purple-600" />
            </div>
          ) : serviceDistribution.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center text-slate-400 text-xs">
              <Layers className="w-6 h-6 text-slate-300 mb-1" />
              <span>No service distribution data available.</span>
            </div>
          ) : (
            <div className="space-y-4">
              {serviceDistribution.map((svc, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{svc.name}</span>
                    <span className="font-bold text-slate-900">
                      {svc.count} ({svc.percentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className={`${svc.color || "bg-blue-600"} h-2.5 rounded-full transition-all`}
                      style={{ width: `${Math.max(2, svc.percentage)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-700">Primary Offering:</span>
              <span className="font-bold text-blue-700">
                {serviceDistribution[0]?.name || "—"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-700">Service Coverage:</span>
              <span className="font-bold text-emerald-700">
                {serviceDistribution.length} Assigned Services
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-5">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-600" />
                <span>Quality & Adherence Trendlines</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Monthly completion and schedule punctuality scores.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              {kpiCards[1]?.value || "—"} Completion
            </span>
          </div>

          {isLoading ? (
            <div className="h-44 flex items-center justify-center">
              <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
            </div>
          ) : monthlyData.length === 0 ? (
            <div className="h-44 flex flex-col items-center justify-center text-slate-400 text-xs">
              <span>No historical quality trendlines recorded.</span>
            </div>
          ) : (
            <div className="space-y-3.5">
              {monthlyData.map((item, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-50/70 border border-slate-100 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-900">{item.month} {item.year || 2026}</span>
                    <div className="flex items-center gap-4 text-slate-600">
                      <span className="text-blue-700">{item.completion}% Completion</span>
                      <span className="text-emerald-700">{item.onTime == null ? "—" : `${item.onTime}% On-Time`}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${item.completion}%` }} />
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${item.onTime || 0}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-5">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600" />
                <span>Weekly Operational Distribution</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Session load and schedule efficiency across weekdays.
              </p>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              Adherence Report
            </span>
          </div>

          {isLoading ? (
            <div className="h-56 flex items-center justify-center">
              <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="h-56 flex items-end justify-between gap-3 pt-6 pb-2 px-2">
              {weeklyBreakdown.map((dayItem, i) => {
                const hPercent = Math.round(
                  ((dayItem.sessions || 0) / maxWeeklySessions) * 100
                );
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                    <span className="text-[11px] font-bold text-slate-800 opacity-0 group-hover:opacity-100 transition-opacity">
                      {dayItem.sessions}
                    </span>
                    <div className="w-full max-w-[34px] bg-slate-100 rounded-t-lg overflow-hidden flex flex-col justify-end h-full">
                      <div
                        className={`transition-all rounded-t-lg w-full ${
                          dayItem.sessions > 0
                            ? "bg-emerald-500 group-hover:bg-emerald-600"
                            : "bg-transparent"
                        }`}
                        style={{ height: `${Math.max(dayItem.sessions > 0 ? 6 : 0, hPercent)}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-slate-600">
                      {dayItem.day}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
              <span>Operational adherence tracked in real-time</span>
            </span>
            <span className="text-slate-400">Weekly Scheduled Rest Days</span>
          </div>
        </div>
      </div>
    </div>
  );
}
