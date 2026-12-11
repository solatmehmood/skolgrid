import type { Metadata } from "next";
import React from "react";
import {
  ArrowRight,
  Building2,
  Calculator,
  CalendarCheck,
  Check,
  CheckCircle2,
  GraduationCap,
  Lock,
  Mail,
  Plug,
  Receipt,
  Sparkles,
  UserPlus,
  Wallet,
} from "lucide-react";
import { HeroPreview } from "@/components/marketing/HeroPreview";
import { RoleSwitcher } from "@/components/marketing/RoleSwitcher";
import { CostCalculator } from "@/components/marketing/CostCalculator";
import { DemoForm } from "@/components/marketing/DemoForm";
import { FaqList, type FaqItem } from "@/components/marketing/FaqList";
import { Reveal } from "@/components/marketing/Reveal";

export const metadata: Metadata = {
  title: "School Management For Every Campus",
  description:
    "Ilmchain brings admissions, fee vouchers, attendance, accounts, staff and parent updates into one system for single-campus schools and multi-campus groups.",
  alternates: { canonical: "/" },
};

const HERO_CHECKS = [
  "Per-campus isolation",
  "Five role views",
  "Active-student billing",
  "No feature tiers",
];

const STRIP = [
  "Single-Campus Schools",
  "Multi-Campus Networks",
  "Role-Based Access",
  "Isolated Campus Records",
];

const STACK = [
  "Admissions & Siblings",
  "Fee Vouchers & Defaulters",
  "OpEx & CapEx Accounting",
  "Exams, Results & Daily Diary",
  "Attendance & Staff",
  "Per-Campus Isolation",
];

const MODULES = [
  {
    icon: UserPlus,
    acc: "sg-acc-indigo",
    title: "Admissions & Sibling Linking",
    body: "Admit a student once, link brothers and sisters, and keep one family record with its concession tag.",
  },
  {
    icon: Receipt,
    acc: "sg-acc-emerald",
    title: "Fee Vouchers & Defaulters",
    body: "Generate monthly vouchers, split installments, apply approved concessions, and see who is overdue by days.",
  },
  {
    icon: Wallet,
    acc: "sg-acc-amber",
    title: "OpEx & CapEx Accounting",
    body: "Record daily expenses and assets per campus, with a monthly view leadership can read.",
  },
  {
    icon: GraduationCap,
    acc: "sg-acc-cyan",
    title: "Exams, Results & Daily Diary",
    body: "Schedule tests, enter marks, print report cards, and post homework parents can see.",
  },
  {
    icon: CalendarCheck,
    acc: "sg-acc-blue",
    title: "Attendance & Staff Records",
    body: "Mark attendance by class and keep staff records with the right level of access for each role.",
  },
  {
    icon: Building2,
    acc: "sg-acc-violet",
    title: "Isolated Per-Campus Data",
    body: "A custom school and campus link for each site, with students, staff and fees kept apart by campus.",
  },
];

const STATS = [
  { num: "5", label: "Role Views", sub: "Principal to parent" },
  { num: "1", label: "Unified Platform", sub: "Admissions to accounts" },
  { num: "PKR 20", label: "Per Active Student", sub: "Billed only on active" },
  { num: "100%", label: "Campus Isolation", sub: "Slugs and records separated" },
];

const STEPS = [
  {
    title: "Setup & Branding",
    body: "School and campus names, links, logo, session and the roles you want enabled.",
  },
  {
    title: "Data Migration",
    body: "Students, guardians, classes, staff records and opening fee balances, imported with you.",
  },
  {
    title: "Walkthrough & Go-Live",
    body: "Role-by-role training on the screens each team actually uses, then you go live.",
  },
];

const FAQ: FaqItem[] = [
  {
    q: "What is Ilmchain?",
    a: "A school management system for single-campus schools and multi-campus groups. It covers admissions, fee vouchers, attendance, accounts, staff, exams and parent updates in one place.",
  },
  {
    q: "Can it run both a single campus and a multi-campus group?",
    a: "Yes. A single campus uses one school link. A group gets a school link plus a separate link for each campus, and every campus keeps its own records.",
  },
  {
    q: "How does per-campus isolation work?",
    a: "Students, staff, fees, attendance and reports are stored against their campus. A campus team sees its own records. Group leadership can compare campuses without mixing their data.",
  },
  {
    q: "Which roles get their own views?",
    a: "CEO / Executive Principal, School Admin / Principal, Accountant, Teacher, and Parent / Student. Each role sees only the screens it needs, scoped to its campus.",
  },
  {
    q: "How is the monthly price calculated?",
    a: "PKR 20 per active student, with volume discounts as you grow, plus a one-time onboarding fee per campus. A campus minimum protects very small campuses. Billing is based on active students only.",
  },
  {
    q: "What does the onboarding fee include?",
    a: "Setup and branding, data migration, and a role-by-role walkthrough. It is charged once per campus and waived when you prepay annually.",
  },
  {
    q: "Are SMS, WhatsApp and custom work included?",
    a: "No. The core covers the daily school work. SMS/WhatsApp API credits and custom development are optional add-ons, quoted separately — never bundled into a package.",
  },
  {
    q: "Do we need to install anything?",
    a: "No. Ilmchain runs in the browser on desktop, tablet and phone. Parents and staff do not need to install an app.",
  },
];

const DEMO_STEPS = [
  "A short call to understand your campuses and roles",
  "A walkthrough using your own fee and class structure",
  "A trial setup plan for your team",
];

export default function MarketingHomePage() {
  return (
    <>
      {/* ------------------------------------------------------------ Hero */}
      <section className="sg-hero">
        <div className="sg-grid-bg" />
        <div className="sg-orb sg-orb-a" />
        <div className="sg-orb sg-orb-b" />

        <div className="sg-hero-inner">
          <span className="sg-hero-badge">
            <Sparkles size={13} />
            School Management For Single &amp; Multi-Campus
          </span>
          <h1>
            Run Every Campus From <span className="sg-grad">One Place</span>
          </h1>
          <p className="sg-hero-lead">
            Admissions, fee vouchers, attendance, accounts, staff and parent updates — one system
            for single-campus schools and multi-campus groups. Each campus keeps its own records, so
            nothing gets mixed up.
          </p>
          <p className="sg-hero-sub">Built for schools and school networks across Pakistan.</p>

          <div className="sg-hero-checks">
            {HERO_CHECKS.map((item) => (
              <span className="sg-check" key={item}>
                <CheckCircle2 size={15} /> {item}
              </span>
            ))}
          </div>

          <div className="sg-hero-actions">
            <a href="#demo" className="sg-btn sg-btn-primary">
              Book A Live Demo <ArrowRight size={16} />
            </a>
            <a href="#calculator" className="sg-btn sg-btn-ghost">
              <Calculator size={16} /> Calculate Monthly Cost
            </a>
          </div>

          <p className="sg-hero-note">
            Transparent per-active-student pricing · No packages ·{" "}
            <a href="#calculator">See your estimate</a>
          </p>
        </div>

        <div className="sg-preview-wrap">
          <HeroPreview />
        </div>
      </section>

      {/* ------------------------------------------------------------ Strip */}
      <div className="sg-strip">
        <div className="sg-container sg-strip-inner">
          <span className="sg-strip-label">Built For</span>
          {STRIP.map((item) => (
            <span className="sg-strip-item" key={item}>
              <Check size={14} /> {item}
            </span>
          ))}
        </div>
      </div>

      {/* --------------------------------------------------- Not just another */}
      <section className="sg-section sg-section-alt">
        <div className="sg-container">
          <div className="sg-split">
            <Reveal>
              <div>
                <span className="sg-badge">Platform</span>
                <h2 className="sg-h2">
                  Not Just Another <span className="sg-grad">School System</span>
                </h2>
                <p className="sg-lead">
                  Ilmchain replaces disconnected registers and spreadsheets with one platform built
                  for how schools actually run.
                </p>
                <p className="sg-lead">
                  Every campus keeps its own records. Every role gets its own screen. Every daily
                  task stays connected.
                </p>
                <a href="#features" className="sg-btn sg-btn-primary" style={{ marginTop: 28 }}>
                  Explore All Features <ArrowRight size={16} />
                </a>
              </div>
            </Reveal>

            <Reveal delay={100}>
              <div className="sg-stack">
                {STACK.map((item) => (
                  <div className="sg-stack-item" key={item}>
                    <i />
                    <span>{item}</span>
                  </div>
                ))}
                <div className="sg-stack-total">
                  <b>= Ilmchain · One Platform</b>
                  <span>All-in-One</span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- Features */}
      <section className="sg-section" id="features">
        <div className="sg-container">
          <Reveal>
            <div className="sg-section-head">
              <span className="sg-badge">Core Modules</span>
              <h2 className="sg-h2">
                Everything The Daily Work Needs,
                <br />
                <span className="sg-grad">Perfectly Connected</span>
              </h2>
              <p className="sg-lead">
                One flat plan covers admissions, fees, accounts, exams, attendance, staff and
                parent updates. No feature tiers.
              </p>
            </div>
          </Reveal>

          <div className="sg-grid-3">
            {MODULES.map((module, index) => {
              const Icon = module.icon;
              return (
                <Reveal key={module.title} delay={index * 45}>
                  <article className={`sg-card ${module.acc}`}>
                    <span className="sg-card-ic">
                      <Icon size={23} />
                    </span>
                    <h3>{module.title}</h3>
                    <p>{module.body}</p>
                    <a href="#demo" className="sg-card-link">
                      Learn more <ArrowRight size={14} />
                    </a>
                  </article>
                </Reveal>
              );
            })}

            <Reveal delay={280}>
              <article className="sg-card sg-acc-pink" style={{ gridColumn: "1 / -1" }}>
                <span className="sg-card-ic">
                  <Plug size={23} />
                </span>
                <h3>Optional Add-Ons, Kept Separate</h3>
                <p>
                  SMS/WhatsApp API credits and custom development are quoted separately. They are
                  never bundled into the core plan or used to unlock a module.
                </p>
                <a href="#demo" className="sg-card-link">
                  Ask about add-ons <ArrowRight size={14} />
                </a>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Roles */}
      <section className="sg-section sg-section-alt" id="roles">
        <div className="sg-container">
          <Reveal>
            <div className="sg-section-head">
              <span className="sg-badge">Role Views</span>
              <h2 className="sg-h2">
                The Right Screen <span className="sg-grad">For The Right Person</span>
              </h2>
              <p className="sg-lead">
                Five focused views. Each role sees only what it needs — and only for its campus.
              </p>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <RoleSwitcher />
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------ Stats */}
      <section className="sg-section">
        <div className="sg-container">
          <Reveal>
            <div className="sg-section-head center">
              <span className="sg-badge">Built Differently</span>
              <h2 className="sg-h2">
                A Platform, <span className="sg-grad">Not A Patchwork</span>
              </h2>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <div className="sg-stats">
              {STATS.map((stat) => (
                <div className="sg-stat" key={stat.label}>
                  <div className="sg-stat-num">{stat.num}</div>
                  <div className="sg-stat-label">{stat.label}</div>
                  <div className="sg-stat-sub">{stat.sub}</div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------------------------- Isolation */}
      <section className="sg-section sg-section-alt">
        <div className="sg-container">
          <div className="sg-iso">
            <Reveal>
              <div>
                <span className="sg-badge">Multi-Campus Isolation</span>
                <h2 className="sg-h2">
                  Each Campus Stays <span className="sg-grad">Its Own Campus</span>
                </h2>
                <p className="sg-lead">
                  Custom school and campus links. Separate students, staff, fees and records. A
                  leader can compare campuses without ever mixing their data.
                </p>

                <div className="sg-iso-list">
                  <div className="sg-iso-item">
                    <span className="n">01</span>
                    <div>
                      <b>Own link for every campus</b>
                      <span>
                        A school link plus a separate campus link, for example{" "}
                        <code>ilmchain.com/beaconwood/campus-1</code>.
                      </span>
                    </div>
                  </div>
                  <div className="sg-iso-item">
                    <span className="n">02</span>
                    <div>
                      <b>Own records and team</b>
                      <span>
                        Students, staff, fee vouchers and reports stay scoped to the campus that
                        owns them.
                      </span>
                    </div>
                  </div>
                  <div className="sg-iso-item">
                    <span className="n">03</span>
                    <div>
                      <b>Comparison, not crossover</b>
                      <span>
                        Leadership sees campus totals. Campus teams only see their own students and
                        staff.
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={100}>
              <div className="sg-iso-panel">
                <div className="sg-iso-panel-head">
                  <b>Beaconwood Group</b>
                  <span className="sg-iso-lock">
                    <Lock size={10} /> Isolated
                  </span>
                </div>
                <div className="sg-iso-body">
                  <div className="sg-iso-school">
                    <b>School Group</b>
                    <span>Session 2026–27</span>
                  </div>
                  <div className="sg-iso-connector" />
                  <div className="sg-iso-campuses">
                    <div className="sg-iso-campus">
                      <div>
                        <b>Campus 1 — DHA</b>
                        <span>campus-1</span>
                      </div>
                      <em>Own records</em>
                    </div>
                    <div className="sg-iso-campus">
                      <div>
                        <b>Campus 2 — Clifton</b>
                        <span>campus-2</span>
                      </div>
                      <em>Own records</em>
                    </div>
                    <div className="sg-iso-campus">
                      <div>
                        <b>Campus 3 — Gulberg</b>
                        <span>campus-3</span>
                      </div>
                      <em>Own records</em>
                    </div>
                  </div>
                </div>
                <div className="sg-iso-panel-foot">
                  No campus can read or change another campus’s records.
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- Calculator */}
      <section className="sg-section" id="calculator">
        <div className="sg-container">
          <Reveal>
            <div className="sg-section-head center">
              <span className="sg-badge sg-badge-emerald">
                <Calculator size={12} /> Pricing Calculator
              </span>
              <h2 className="sg-h2">
                One Flat Rate. <span className="sg-grad">No Surprises</span>.
              </h2>
              <p className="sg-lead">
                Pay PKR 20 per active student, with volume discounts as you grow, plus a one-time
                onboarding fee per campus. Move the sliders to see your estimate.
              </p>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <CostCalculator />
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------- Onboarding */}
      <section className="sg-section sg-section-alt" id="onboarding">
        <div className="sg-container">
          <Reveal>
            <div className="sg-section-head">
              <span className="sg-badge">Onboarding</span>
              <h2 className="sg-h2">
                Three Steps <span className="sg-grad">To Go Live</span>
              </h2>
              <p className="sg-lead">A guided setup, not a DIY migration.</p>
            </div>
          </Reveal>
          <div className="sg-steps">
            {STEPS.map((step, index) => (
              <Reveal key={step.title} delay={index * 70}>
                <article className="sg-step">
                  <span className="sg-step-num">{String(index + 1).padStart(2, "0")}</span>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- FAQ */}
      <section className="sg-section" id="faq">
        <div className="sg-container">
          <Reveal>
            <div className="sg-section-head center">
              <span className="sg-badge">FAQ</span>
              <h2 className="sg-h2">
                Questions School Owners <span className="sg-grad">Ask</span>
              </h2>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <FaqList items={FAQ} />
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------- Demo */}
      <section className="sg-section sg-section-alt" id="demo">
        <div className="sg-container">
          <div className="sg-demo">
            <Reveal>
              <div className="sg-demo-copy">
                <span className="sg-badge">Book A Live Demo</span>
                <h2 className="sg-h2">
                  See It With <span className="sg-grad">Your Own Campuses</span>
                </h2>
                <p>
                  Tell us the basics. We will walk through your roles, fee structure and campuses,
                  then set up a trial that matches how your school actually runs.
                </p>

                <ul className="sg-demo-next">
                  {DEMO_STEPS.map((step) => (
                    <li key={step}>
                      <Check size={14} /> {step}
                    </li>
                  ))}
                </ul>

                <p className="sg-demo-direct">
                  <Mail size={14} /> Prefer email?{" "}
                  <a href="mailto:hello@ilmchain.com">hello@ilmchain.com</a>
                </p>
              </div>
            </Reveal>

            <Reveal delay={80}>
              <DemoForm />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- Final CTA */}
      <section className="sg-cta">
        <div className="sg-container">
          <h2>
            Transform Your School <span className="sg-grad">In Three Steps</span>
          </h2>
          <p>
            Switch to one system for every campus, every role and every daily task — with per-campus
            records that never mix.
          </p>
          <div className="sg-cta-actions">
            <a href="#demo" className="sg-btn sg-btn-primary">
              Book A Live Demo <ArrowRight size={16} />
            </a>
            <a href="#calculator" className="sg-btn sg-btn-ghost">
              Calculate Monthly Cost
            </a>
          </div>
          <div className="sg-cta-checks">
            <span>✓ Active-student billing</span>
            <span>✓ Per-campus isolation</span>
            <span>✓ Role-based views</span>
            <span>✓ Guided onboarding</span>
          </div>
        </div>
      </section>
    </>
  );
}
