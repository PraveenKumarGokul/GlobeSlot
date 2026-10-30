# Globeslot — Frontend

A modern, high-performance landing page and web application for **Globeslot**, the global ticketing and slot reservation platform designed for seamless booking across every timezone.

Built with **React 19**, **Vite**, and **Tailwind CSS v4**.

---

## Landing Page

The Globeslot landing page is architected as a modular, responsive, and conversion-focused experience designed to showcase frictionless slot booking and ticket management.

### Key Sections & Components

- **Navigation Bar (`Navbar`)**
  - Sticky header with glassmorphism backdrop blur (`backdrop-blur-md`).
  - Active section spy with smooth scroll transitions.
  - Fully responsive mobile slide-out menu drawer.

- **Hero Section (`HeroSection`)**
  - **Hero Content & CTAs**: Dynamic headline highlighting timezone-aware scheduling, subtitle, and primary call-to-action buttons.
  - **Live Booking Preview (`BookingPreview` & `CalendarPicker`)**: Interactive calendar date selector and time slot picker demonstrating real-time availability and local/UTC timezone sync.
  - **Industry Badges**: Highlights support for hospitals, clinics, retail shops, service desks, and pharmacies.

- **Features Section (`FeaturesSection`)**
  - Grid of core platform capabilities: instant calendar synchronization, zero-friction slot reservation links, multi-timezone handling, and customizable ticket branding.

- **How It Works (`HowItWorksSection`)**
  - Step-by-step walkthrough explaining the end-to-end workflow: creating slot pages, sharing links, instant attendee bookings, and automated reminders.

- **Benefits & Hospitality Desk (`BenefitsSection`)**
  - Demonstrates clear attendee ticket readiness before arrival.
  - Features a custom squircle reception illustration (`/reception.png`) with natural drop-shadow elevation.
  - Overlay appointment confirmation badge displaying ticket status, location, and dual UTC/local time confirmations.

- **Operations & Capacity Management (`OperationsSection`)**
  - Highlights capacity controls, team coordination, conflict-free scheduling, and real-time counter updates.

- **Solutions & Real-World Use Cases (`UseCasesSection`)**
  - **Use Case Card (`UseCaseCard`)**: Deep-dive into real-world applications (hospital visits, retail appointments, service counters) with live performance statistics.
  - **Automated Reminder Preview**: Showcase illustration (`/reminder.png`) featuring curved corners and calendar synchronization.

- **Pricing Section (`PricingSection`)**
  - Tiered plan comparison cards highlighting starter, pro, and enterprise tiers with feature breakdowns.

- **FAQ Section (`FAQSection`)**
  - Accordion-based answers to common questions about timezone conversions, calendar integrations, and customization options.

- **Call to Action (`CTASection`) & Footer (`Footer`)**
  - High-impact closing banner driving free trial starts and demo bookings.
  - Comprehensive site links, resources, legal policies, and brand social channels.

### Visual Assets (`public/`)

- `reception.png`: Borderless squircle reception desk artwork featured in the Benefits section.
- `reminder.png`: Calendar reminder schedule preview with smoothed rounded corners in the Solutions section.
- `favicon.svg` & `icons.svg`: Vector branding icons and favicon assets.

---

## Technology Stack

- **Framework**: [React 19](https://react.dev/)
- **Build Tool**: [Vite 8](https://vite.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Typography**: [Inter Variable](https://fontsource.org/fonts/inter)
- **Component Primitives**: [Base UI](https://base-ui.com/) & [shadcn/ui](https://ui.shadcn.com/)

---

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm, pnpm, or yarn

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd shnoor-frontend

# Install dependencies
npm install
```

### Development Server

Start Vite dev server with hot module replacement (HMR):

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Production Build

Create an optimized production bundle in the `dist` directory:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

### Code Quality & Linting

```bash
npm run lint
```
