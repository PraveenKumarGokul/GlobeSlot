import FooterLinkGroup from './FooterLinkGroup.jsx';

export default function FooterSections({ audienceLinks, supportLinks }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 sm:gap-12 lg:gap-16 xl:gap-20">
      <FooterLinkGroup
        heading="Product"
        links={
          [
            { label: 'Appointment tickets', href: '#solutions' },
            { label: 'UTC scheduling', href: '#solutions' },
            { label: 'Payments', href: '#solutions' },
            { label: 'Locations', href: '#how-it-works' },
            { label: 'Pricing', href: '#pricing' },
          ]
        }
      />
      <FooterLinkGroup
        heading="Made for you"
        links={
          [
            { label: 'Hospitals & clinics', href: '#solutions' },
            { label: 'Shops & retail', href: '#solutions' },
            { label: 'Pharmacies & labs', href: '#solutions' },
            { label: 'Service counters', href: '#solutions' },
          ]
        }
      />
      <FooterLinkGroup
        heading="A little support"
        links={
          [
            { label: 'Help center', href: '#faq' },
            { label: 'Guides & stories', href: '#faq' },
            { label: 'About Globeslot', href: '#solutions' },
            { label: 'Contact us', href: '#contact' },
          ]
        }
      />
    </div>
  );
}