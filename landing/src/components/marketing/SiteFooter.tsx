import React from "react";
import Link from "next/link";
import { BrandMark } from "./BrandMark";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="sg-footer">
      <div className="sg-container">
        <div className="sg-footer-cta">
          <div>
            <h3>Ready To See It With Your Own Campuses?</h3>
            <p>
              A short walkthrough using your fee structure, classes and campuses — then a trial plan
              for your team.
            </p>
          </div>
          <div className="sg-footer-cta-actions">
            <a href="#demo" className="sg-btn sg-btn-primary">
              Book A Live Demo
            </a>
            <a href="#calculator" className="sg-btn sg-btn-ghost">
              Calculate Monthly Cost
            </a>
          </div>
        </div>

        <div className="sg-footer-grid">
          <div className="sg-footer-brand">
            <Link href="/" className="sg-brand" aria-label="Ilmchain home">
              <BrandMark />
              <span className="sg-brand-text">
                <span className="sg-brand-name">Ilmchain</span>
                <span className="sg-brand-domain">ilmchain.com</span>
              </span>
            </Link>
            <p>
              School management for single-campus schools and multi-campus groups. Admissions, fee
              vouchers, attendance, accounts, staff and parent updates — with each campus kept
              separate.
            </p>
          </div>

          <div>
            <h4>Explore</h4>
            <div className="sg-footer-links">
              <a href="#features">Features</a>
              <a href="#roles">Role Views</a>
              <a href="#calculator">Cost Calculator</a>
              <a href="#faq">FAQ</a>
            </div>
          </div>

          <div>
            <h4>Platform</h4>
            <div className="sg-footer-links">
              <a href="#features">Multi-Campus Isolation</a>
              <a href="#features">Custom School Slugs</a>
              <a href="#onboarding">Onboarding</a>
              <a href="#calculator">Per-Student Pricing</a>
            </div>
          </div>

          <div>
            <h4>Get Started</h4>
            <div className="sg-footer-links">
              <a href="#demo">Book A Live Demo</a>
              <a href="mailto:hello@ilmchain.com">hello@ilmchain.com</a>
              <span>Lahore, Pakistan</span>
            </div>
          </div>
        </div>

        <div className="sg-footer-bottom">
          <span>© {year} Ilmchain. All rights reserved.</span>
          <span>Built for single-campus and multi-campus schools.</span>
        </div>
      </div>
    </footer>
  );
}
