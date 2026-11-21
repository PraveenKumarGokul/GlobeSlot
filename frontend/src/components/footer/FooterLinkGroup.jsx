export default function FooterLinkGroup({ heading, links }) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-slate-900 dark:text-[#F0DCE6] mb-4 tracking-tight">
        {heading}
      </h4>
      <ul className="space-y-3">
        {links.map((link) => (
          <li key={link.label}>
            <a
              href={link.href}
              className="text-sm text-slate-600 dark:text-[#D2AFC1] hover:text-slate-900 dark:hover:text-[#FCE7F0] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 focus-visible:rounded-xs inline-block"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}