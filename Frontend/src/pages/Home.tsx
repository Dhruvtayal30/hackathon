import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Mail, MessageSquare, Shield } from "lucide-react";

import citizenMobileUi from "@/assets/citizen-mobile-ui.jpg";


export default function Home() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <Navigation />

      <main>
        <Hero />
        <DashboardPreview />
        <Accessibility />
      </main>

      <Footer />
    </div>
  );
}

function Navigation() {
  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex size-8 items-center justify-center rounded bg-primary font-bold text-primary-foreground">
            C
          </div>
          <span className="text-lg font-semibold tracking-tight">
            CivicPulse
            <span className="ml-2 border-l border-border pl-2 text-sm font-normal text-muted-foreground">
              Portal
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-6 text-sm font-medium">
          <Link to="/submit" className="text-primary transition-colors hover:text-primary/80">
            Citizens
          </Link>
          <Link to="/dashboard" className="transition-colors hover:text-primary">
            Staff Dashboard
          </Link>
          <Link to="/login" className="transition-colors hover:text-primary">
            Sign in
          </Link>
          <Link
            to="/submit"
            className="inline-flex items-center justify-center rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background shadow-sm transition-colors hover:bg-foreground/90"
          >
            Get Help
          </Link>
        </div>
      </div>
    </nav>
  );
}

function Hero() {
  return (
    <header className="mx-auto max-w-4xl px-6 pb-16 pt-24 animate-fade-up">
      <div className="inline-block rounded-full bg-primary/10 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-primary">
        Official Service
      </div>
      <h1 className="mt-6 text-balance text-5xl font-bold leading-[0.9] tracking-tighter md:text-6xl">
        Your voice for a better city.
      </h1>
      <p className="mt-8 max-w-[55ch] text-balance text-xl leading-relaxed text-muted-foreground">
        Report non-emergency issues, track resolutions in real-time, and help us improve public
        infrastructure across all municipal districts.
      </p>
      <div className="mt-10 flex flex-wrap gap-4">
        <Link
          to="/submit"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-8 py-4 font-semibold text-primary-foreground shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl"
        >
          File a New Complaint
          <ArrowRight className="size-4" />
        </Link>
        <Link
          to="/dashboard"
          className="inline-flex items-center justify-center rounded-lg border border-border bg-card px-8 py-4 font-semibold transition-colors hover:bg-secondary"
        >
          Check Status
        </Link>
      </div>
    </header>
  );
}

function DashboardPreview() {
  const complaints = [
    {
      id: "#772-B",
      subject: "Pothole repair request",
      location: "242 Oak St, North District",
      status: "In Progress",
      statusColor: "bg-secondary text-secondary-foreground",
      priority: "High",
    },
    {
      id: "#819-A",
      subject: "Streetlight failure",
      location: "Central Park Ave",
      status: "New Request",
      statusColor: "bg-primary/10 text-primary",
      priority: "Medium",
    },
    {
      id: "#604-D",
      subject: "Broken sidewalk",
      location: "Industrial Loop",
      status: "Resolved",
      statusColor: "bg-accent/10 text-accent",
      priority: "Low",
    },
  ];

  return (
    <section className="mx-auto max-w-7xl border-t border-border px-6 py-20">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-3">
          <div className="mb-4 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Staff Portal
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border bg-card p-3 shadow-sm font-medium">
            <span>Overview</span>
            <span className="size-2 rounded-full bg-accent" />
          </div>
          <div className="cursor-pointer rounded-lg p-3 text-muted-foreground transition-colors hover:bg-secondary">
            Assigned Reports
          </div>
          <div className="cursor-pointer rounded-lg p-3 text-muted-foreground transition-colors hover:bg-secondary">
            Resolved Archives
          </div>
          <div className="cursor-pointer rounded-lg p-3 text-muted-foreground transition-colors hover:bg-secondary">
            Public Metrics
          </div>
        </div>

        <div className="lg:col-span-9">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Department Inbox</h2>
              <p className="text-sm text-muted-foreground">Urban Infrastructure & Safety</p>
            </div>
            <div className="rounded border border-border bg-card px-3 py-1 font-mono text-xs">
              Updated 2m ago
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="p-4 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    ID
                  </th>
                  <th className="p-4 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    Subject
                  </th>
                  <th className="p-4 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    Status
                  </th>
                  <th className="p-4 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    Priority
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {complaints.map((c) => (
                  <tr key={c.id} className="cursor-pointer transition-colors hover:bg-primary/5">
                    <td className="p-4 font-mono text-sm">{c.id}</td>
                    <td className="p-4">
                      <div className="font-medium">{c.subject}</div>
                      <div className="text-xs text-muted-foreground">{c.location}</div>
                    </td>
                    <td className="p-4">
                      <span
                        className={`inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold uppercase ${c.statusColor}`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="p-4 text-sm">{c.priority}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

function Accessibility() {
  return (
    <section className="bg-foreground px-6 py-20 text-background">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-col items-center gap-12 md:flex-row">
          <div className="flex-1 space-y-6">
            <h3 className="text-3xl font-bold leading-tight tracking-tight">
              Designed for Accessibility
            </h3>
            <p className="leading-relaxed text-background/60">
              Our submission process follows strict accessibility standards, ensuring every citizen
              can file reports regardless of their hardware or connection speed.
            </p>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
                <span>Automated status updates via SMS or Email</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-accent" />
                <span>Zero-friction mobile-first interface</span>
              </li>
              <li className="flex items-start gap-3">
                <Shield className="mt-0.5 size-5 shrink-0 text-primary" />
                <span>Secure, verified submissions with role-based access</span>
              </li>
            </ul>
          </div>
          <div className="flex-1 w-full">
            <img
              src={citizenMobileUi}
              alt="Mobile complaint submission interface showing a clean form with location and photo upload fields"
              className="w-full rounded-2xl bg-background/10 outline outline-1 outline-background/10"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="mx-auto max-w-7xl border-t border-border px-6 py-12">
      <div className="flex flex-col items-center justify-between gap-8 md:flex-row">
        <div className="flex items-center gap-3">
          <div className="size-6 rounded bg-muted" />
          <span className="font-bold tracking-tight">CivicPulse</span>
        </div>
        <div className="flex gap-8 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
          <a href="#" className="transition-colors hover:text-foreground">
            Privacy Policy
          </a>
          <a href="#" className="transition-colors hover:text-foreground">
            Open Data Portal
          </a>
          <a href="#" className="transition-colors hover:text-foreground">
            City Hall
          </a>
        </div>
      </div>
    </footer>
  );
}
