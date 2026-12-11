"use client";

import React, { useState } from "react";
import { ArrowRight, Check, CheckCircle2 } from "lucide-react";

type Submitted = {
  name: string;
  school: string;
  city: string;
  campuses: string;
  phone: string;
};

const NEXT_STEPS = [
  "A short call to understand your campuses and roles",
  "A walkthrough using your own fee and class structure",
  "A trial setup plan for your team",
];

export function DemoForm() {
  const [submitted, setSubmitted] = useState<Submitted | null>(null);

  if (submitted) {
    return (
      <div className="sg-demo-success" aria-live="polite">
        <span className="ic">
          <CheckCircle2 size={22} />
        </span>
        <h3>Thanks, {submitted.name}. Your Demo Request Is In.</h3>
        <p>
          We’ll contact you on <b>{submitted.phone}</b> to confirm a time. If you need to add
          anything, email <a href="mailto:hello@ilmchain.com">hello@ilmchain.com</a>.
        </p>

        <div className="summary">
          <span>
            <b>School:</b> {submitted.school}
          </span>
          <span>
            <b>City:</b> {submitted.city}
          </span>
          <span>
            <b>Campuses:</b> {submitted.campuses}
          </span>
        </div>

        <ul className="sg-demo-next">
          {NEXT_STEPS.map((step) => (
            <li key={step}>
              <Check size={14} /> {step}
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="sg-btn sg-btn-ghost"
          onClick={() => setSubmitted(null)}
        >
          Send Another Request
        </button>
      </div>
    );
  }

  return (
    <form
      className="sg-form"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setSubmitted({
          name: String(data.get("name") ?? "").trim(),
          school: String(data.get("school") ?? "").trim(),
          city: String(data.get("city") ?? "").trim(),
          campuses: String(data.get("campuses") ?? "").trim(),
          phone: String(data.get("phone") ?? "").trim(),
        });
      }}
    >
      <div className="sg-form-head">
        <b>Tell Us About Your School</b>
        <span>Five fields. One short call.</span>
      </div>

      <div className="sg-form-grid">
        <label className="sg-field">
          <span>
            Name <i>*</i>
          </span>
          <input name="name" type="text" autoComplete="name" required placeholder="Ayesha Khan" />
        </label>
        <label className="sg-field">
          <span>
            School Name <i>*</i>
          </span>
          <input
            name="school"
            type="text"
            autoComplete="organization"
            required
            placeholder="Beaconwood Academy"
          />
        </label>
        <label className="sg-field">
          <span>
            City <i>*</i>
          </span>
          <input name="city" type="text" autoComplete="address-level2" required placeholder="Lahore" />
        </label>
        <label className="sg-field">
          <span>
            Number Of Campuses <i>*</i>
          </span>
          <select name="campuses" required defaultValue="2–3 campuses">
            <option>1 campus</option>
            <option>2–3 campuses</option>
            <option>4–6 campuses</option>
            <option>7–15 campuses</option>
          </select>
        </label>
      </div>

      <label className="sg-field">
        <span>
          Phone / WhatsApp <i>*</i>
        </span>
        <input name="phone" type="tel" autoComplete="tel" required placeholder="+92 300 123 4567" />
      </label>

      <button type="submit" className="sg-btn sg-btn-primary sg-btn-block">
        Book A Live Demo <ArrowRight size={16} />
      </button>

      <p className="sg-form-note">We only use these details to arrange your demo.</p>
    </form>
  );
}
