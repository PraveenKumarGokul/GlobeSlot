import { Lock, UserCheck, Server } from "lucide-react";

export default function PrivacyHighlights() {
  const highlights = [
    {
      title: "Zero Payment Storing",
      description: "We never store full card numbers, CVV codes, or banking PINs. All transactions run through PCI-DSS certified providers.",
      icon: Lock,
      iconColor: "text-blue-600 dark:text-[#E879A5]",
      bgColor: "bg-blue-50 dark:bg-[#36202C]",
    },
    {
      title: "You Own Your Data",
      description: "Access, export, update, or permanently delete your account data at any time under global privacy regulations.",
      icon: UserCheck,
      iconColor: "text-violet-600 dark:text-[#F08DB4]",
      bgColor: "bg-violet-50 dark:bg-[#36202C]",
    },
    {
      title: "Encrypted & Isolated",
      description: "Multi-tenant isolation and TLS encryption in transit keep appointments, slots, and tenant records strictly confidential.",
      icon: Server,
      iconColor: "text-emerald-600 dark:text-[#86efac]",
      bgColor: "bg-emerald-50 dark:bg-[#25161E]",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-12">
      {highlights.map((item) => {
        const IconComponent = item.icon;
        return (
          <div
            key={item.title}
            className="p-5 rounded-2xl bg-white dark:bg-[#1F1219] border border-slate-200/90 dark:border-[#472B39] shadow-xs hover:shadow-md transition-shadow"
          >
            <div className={`w-10 h-10 rounded-xl ${item.bgColor} ${item.iconColor} flex items-center justify-center mb-3`}>
              <IconComponent className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-slate-900 dark:text-[#FCE7F0] text-base">
              {item.title}
            </h3>
            <p className="text-sm text-slate-600 dark:text-[#D2AFC1] mt-1 leading-relaxed">
              {item.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}
