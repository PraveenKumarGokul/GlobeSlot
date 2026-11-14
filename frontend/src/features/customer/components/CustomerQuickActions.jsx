import { Link } from "react-router-dom";
import {
  CalendarPlus,
  Search,
  History,
  Sparkles,
  User,
  ArrowUpRight,
} from "lucide-react";

export default function CustomerQuickActions() {
  const actions = [
    {
      title: "Book Appointment",
      subtitle: "Find & book slots",
      to: "/customer/new-appointment",
      icon: CalendarPlus,
      color: "bg-violet-50 text-violet-600",
    },
    {
      title: "Explore Services",
      subtitle: "Browse services",
      to: "/customer/services",
      icon: Search,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Booking History",
      subtitle: "View receipts & past visits",
      to: "/customer/history",
      icon: History,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Manage Profile",
      subtitle: "Update details & preferences",
      to: "/customer/profile",
      icon: User,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base">
              Quick Actions
            </h3>
            <p className="text-xs text-slate-500">
              Fast access to key appointment features
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {actions.map((act) => {
          const Icon = act.icon;
          return (
            <Link
              key={act.title}
              to={act.to}
              className="group flex items-center justify-between p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-violet-200 hover:shadow-xs transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${act.color} transition-colors group-hover:scale-105`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-slate-900 text-sm group-hover:text-brand-700 transition-colors">
                      {act.title}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {act.subtitle}
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-brand-700 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
