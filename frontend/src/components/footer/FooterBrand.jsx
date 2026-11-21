import BrandLogo from '../common/BrandLogo.jsx';

export default function FooterBrand({ platformBranding }) {
  return (
    <div className="flex flex-col items-start">
      <a
        href="#hero"
        onClick={(e) => {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        className="flex items-center space-x-3 cursor-pointer group"
      >
        <div className="w-9 h-9 rounded-xl shadow-md shadow-[#472337]/20 group-hover:scale-105 transition-transform">
          <BrandLogo alt="" />
        </div>
        <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
          {platformBranding.platformName || 'Globeslot'}
        </span>
      </a>
      <p className="text-slate-600 dark:text-[#D2AFC1] text-sm leading-relaxed mt-4 font-normal">
        {platformBranding.branding.tagline || 'Global appointment ticketing. UTC-based. Locally understood.'}
      </p>
    </div>
  );
}