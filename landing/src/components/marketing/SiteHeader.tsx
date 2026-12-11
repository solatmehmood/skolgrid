"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import { BrandMark } from "./BrandMark";

const NAV = [
  { label: "Features", href: "#features" },
  { label: "Role Views", href: "#roles" },
  { label: "Cost Calculator", href: "#calculator" },
  { label: "FAQ", href: "#faq" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(window.scrollY > 8);
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className={`sg-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="sg-container sg-header-inner">
        <Link href="/" className="sg-brand" aria-label="Ilmchain home" onClick={() => setOpen(false)}>
          <BrandMark />
          <span className="sg-brand-text">
            <span className="sg-brand-name">Ilmchain</span>
            <span className="sg-brand-domain">ilmchain.com</span>
          </span>
        </Link>

        <nav className="sg-nav" aria-label="Primary">
          {NAV.map((item) => (
            <a key={item.label} href={item.href} className="sg-nav-link">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="sg-header-actions">
          <a href="#calculator" className="sg-btn sg-btn-ghost sg-btn-sm">
            Calculate Cost
          </a>
          <a href="#demo" className="sg-btn sg-btn-primary sg-btn-sm">
            Book A Live Demo <ArrowRight size={15} />
          </a>
        </div>

        <button
          type="button"
          className="sg-menu-btn"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="sg-mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>

      {open ? (
        <div className="sg-mobile-panel" id="sg-mobile-nav">
          {NAV.map((item) => (
            <a key={item.label} href={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </a>
          ))}
          <a href="#demo" className="sg-btn sg-btn-primary sg-btn-sm" onClick={() => setOpen(false)}>
            Book A Live Demo <ArrowRight size={15} />
          </a>
        </div>
      ) : null}

      <span className="sg-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
    </header>
  );
}
