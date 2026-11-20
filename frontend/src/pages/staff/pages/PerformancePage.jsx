import ThemedSelect from "../../../components/common/ThemedSelect.jsx";
import { useState, useEffect, useCallback, useMemo } from "react";
import {
  CheckCircle2,
  Clock,
  CalendarCheck,
  Users,
  BarChart3,
  Layers,
  Loader2,
} from "lucide-react";
import staffService from "../../../services/staffService.js";
import PageHeader from "../components/PageHeader.jsx";
import StatCard from "../components/StatCard.jsx";
import AlertBanner from "../components/AlertBanner.jsx";
import LoadingState from "../components/LoadingState.jsx";

const TIMEFRAME_OPTIONS = [
  { value: "This Week", label: "This Week" },
  { value: "This Month", label: "This Month" },
  { value: "Last Month", label: "Last Month" },
  { value: "This Quarter", label: "This Quarter" },
  { value: "Year to Date", label: "Year to Date" },
];

const ICON_MAP = {
  CalendarCheck,
  CheckCircle2,
  Clock,
  Users,
};

const INITIAL_KPIS = [
  {
    title: "Service Volume",
    value: "0",
    change: "+0% vs last period",
    isPositive: true,
    caption: "Completed appointments",
    iconName: "CalendarCheck",
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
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
  },
];

export default function PerformancePage() {
  const [timeframe, setTimeframe] = useState("This Month");
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);

  const [kpiCards, setKpiCards] = useState(INITIAL_KPIS);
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
        message:
          err?.response?.data?.error?.message ||
          err?.message ||
          "Failed to load performance metrics.",
      });
    } finally {
      setIsLoading(false);
    }
  }, [timeframe]);

  useEffect(() => {
    void Promise.resolve().then(fetchPerformance);
  }, [fetchPerformance]);

  const maxMonthlyAppointments = useMemo(
    () =>
      Math.max(
        1,
        ...monthlyData.map((m) => m.appointments || 0),
        10
      ),
    [monthlyData]
  );

  const maxWeeklySessions = useMemo(
    () =>
      Math.max(
        1,
        ...weeklyBreakdown.map((w) => w.sessions || 0),
        10
      ),
    [weeklyBreakdown]
  );

  return (
    <div className="staff-performance space-y-6 sm:space-y-7">
      {feedback && (
        <AlertBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <PageHeader
        title="My Performance Analytics"
        subtitle="Track clinical delivery velocity, schedule punctuality, service distribution, and patient satisfaction ratings."
        actions={
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 hidden sm:inline">
              Period:
            </span>
            <ThemedSelect
              value={timeframe}
              onChange={(val) => setTimeframe(val)}
              options={TIMEFRAME_OPTIONS}
              buttonClassName="h-9 min-w-36 justify-between text-xs"
            />
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card, idx) => {
          const Icon = ICON_MAP[card.iconName] || BarChart3;
          return (
            <StatCard
              key={idx}
              title={card.title}
              value={card.value}
              caption={card.caption}
              change={card.change}
              isPositive={card.isPositive}
              icon={Icon}
              iconBg={card.iconBg}
              iconColor={card.iconColor}
            />
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-blue-600" />
                <span>Monthly Appointment Throughput</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Total consultations rendered per calendar month.
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 w-fit">
              Monthly Trend
            </span>
          </div>

          {isLoading ? (
            <LoadingState label="Loading monthly throughput..." />
          ) : monthlyData.length === 0 ? (
            <div className="h-56 flex flex-col items-center justify-center text-slate-400 text-xs">
              <span>No completed consultation volume data recorded.</span>
            </div>
          ) : (
            <div className="h-56 flex items-end justify-between gap-2 pt-8 pb-2 px-2">
              {monthlyData.map((item, idx) => {
                const heightPercent = Math.round(
                  ((item.appointments || 0) / maxMonthlyAppointments) * 100
                );
                return (
                  <div
                    key={idx}
                    className="flex-1 flex flex-col items-center gap-2 group h-full justify-end"
                  >
                    <span className="text-[11px] font-bold text-slate-800 opacity-0 group-hover:opacity-100 transition-opacity">
                      {item.appointments}
                    </span>
                    <div className="w-full max-w-10 bg-slate-100 rounded-t-lg overflow-hidden flex flex-col justify-end h-full">
                      <div
                        className="bg-blue-600 group-hover:bg-blue-700 transition-all rounded-t-lg w-full"
                        style={{ height: `${Math.max(6, heightPercent)}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-slate-500">
                      {item.month}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" />
              <span>Completed Sessions</span>
            </span>
            <span className="text-slate-400">Target: 30 sessions / month</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-600" />
              <span>Service Distribution</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Breakdown across assigned treatment types.
            </p>
          </div>

          {isLoading ? (
            <LoadingState label="Loading service distribution..." />
          ) : serviceDistribution.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              No service delivery statistics available.
            </div>
          ) : (
            <div className="space-y-3.5 pt-2">
              {serviceDistribution.map((item, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 truncate max-w-45">
                      {item.service}
                    </span>
                    <span className="font-bold text-slate-900">
                      {item.count}{" "}
                      <span className="text-[11px] font-normal text-slate-400">
                        ({item.percentage}%)
                      </span>
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-2 rounded-full ${
                        idx === 0
                          ? "bg-blue-600"
                          : idx === 1
                          ? "bg-purple-600"
                          : idx === 2
                          ? "bg-emerald-600"
                          : "bg-amber-500"
                      }`}
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Completion vs. Punctuality Adherence</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Monthly quality benchmark comparisons.
              </p>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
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
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-50/70 border border-slate-100 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-900">
                      {item.month} {item.year || 2026}
                    </span>
                    <div className="flex items-center gap-4 text-slate-600">
                      <span className="text-blue-700">
                        {item.completion}% Completion
                      </span>
                      <span className="text-emerald-700">
                        {item.onTime == null ? "—" : `${item.onTime}% On-Time`}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-blue-600 h-1.5 rounded-full"
                        style={{ width: `${item.completion}%` }}
                      />
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-emerald-500 h-1.5 rounded-full"
                        style={{ width: `${item.onTime || 0}%` }}
                      />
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
                  <div
                    key={i}
                    className="flex-1 flex flex-col items-center gap-2 group h-full justify-end"
                  >
                    <span className="text-[11px] font-bold text-slate-800 opacity-0 group-hover:opacity-100 transition-opacity">
                      {dayItem.sessions}
                    </span>
                    <div className="w-full max-w-8.5 bg-slate-100 rounded-t-lg overflow-hidden flex flex-col justify-end h-full">
                      <div
                        className={`transition-all rounded-t-lg w-full ${
                          dayItem.sessions > 0
                            ? "bg-emerald-500 group-hover:bg-emerald-600"
                            : "bg-transparent"
                        }`}
                        style={{
                          height: `${Math.max(
                            dayItem.sessions > 0 ? 6 : 0,
                            hPercent
                          )}%`,
                        }}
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
