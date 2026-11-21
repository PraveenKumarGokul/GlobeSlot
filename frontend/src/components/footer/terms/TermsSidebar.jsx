import { Scale, Search, ChevronRight } from "lucide-react";

export default function TermsSidebar({
  sections,
  filteredSections,
  activeSection,
  searchQuery,
  onSearchChange,
  onSectionClick,
}) {
  return (
    <aside className="lg:col-span-4 order-2 lg:order-1 flex flex-col">
      <div className="h-[496px] flex flex-col p-6 rounded-3xl bg-white dark:bg-[#1F1219] border border-slate-200/90 dark:border-[#472B39] shadow-xs transition-colors">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-[#472B39] shrink-0">
          <h3 className="text-base font-bold text-slate-900 dark:text-[#FCE7F0] flex items-center gap-2">
            <Scale className="w-4 h-4 text-violet-600 dark:text-[#E879A5]" />
            Terms Sections
          </h3>
          <span className="text-xs text-slate-400 dark:text-[#A98296]">{sections.length} clauses</span>
        </div>

        <div className="relative mb-3 shrink-0">
          <Search className="w-4 h-4 text-slate-400 dark:text-[#A98296] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search terms..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200 dark:border-[#603149] text-slate-800 dark:text-[#FCE7F0] placeholder:text-slate-400 dark:placeholder:text-[#A98296] focus:outline-hidden focus:ring-2 focus:ring-violet-500 dark:focus:ring-[#E879A5] transition-colors"
          />
        </div>

        <nav className="h-[340px] space-y-1 overflow-y-auto pr-1">
          {filteredSections.map((sec) => {
            const IconComponent = sec.icon;
            const isActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => onSectionClick(sec.id)}
                className={`w-full h-9 text-left px-3 py-2 rounded-xl text-xs sm:text-sm font-medium flex items-center justify-between transition-colors cursor-pointer shrink-0 ${
                  isActive
                    ? "bg-violet-50 dark:bg-[#36202C] text-violet-700 dark:text-[#FCE7F0] font-semibold ring-1 ring-violet-500/30 dark:ring-[#E879A5]/30"
                    : "text-slate-600 dark:text-[#D2AFC1] hover:bg-slate-100/70 dark:hover:bg-[#2B1922] hover:text-slate-900 dark:hover:text-[#FCE7F0]"
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <IconComponent
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isActive ? "text-violet-600 dark:text-[#E879A5]" : "text-slate-400 dark:text-[#A98296]"
                    }`}
                  />
                  <span className="truncate">{sec.title}</span>
                </span>
                <ChevronRight
                  className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                    isActive ? "translate-x-0.5 text-violet-600 dark:text-[#E879A5]" : "text-slate-300 dark:text-[#603149] opacity-60"
                  }`}
                />
              </button>
            );
          })}
          {filteredSections.length === 0 && (
            <p className="text-xs text-slate-400 dark:text-[#A98296] p-2 text-center">No matching clauses found.</p>
          )}
        </nav>
      </div>
    </aside>
  );
}
