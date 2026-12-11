"use client";

import React, { useState } from "react";
import { ArrowRight } from "lucide-react";

const RATE = 20;
const CAMPUS_MIN = 6000;
const ONBOARDING_PER_CAMPUS = 25000;
const MIN_STUDENTS = 50;
const MAX_STUDENTS = 5000;

const TIERS = [
  { min: 2000, pct: 20 },
  { min: 1000, pct: 15 },
  { min: 500, pct: 10 },
  { min: 200, pct: 5 },
  { min: 0, pct: 0 },
];

function tierFor(students: number) {
  return TIERS.find((tier) => students >= tier.min) ?? TIERS[TIERS.length - 1];
}

function pkr(value: number): string {
  return `PKR ${Math.round(value).toLocaleString("en-PK")}`;
}

export function CostCalculator() {
  const [students, setStudents] = useState(450);
  const [campuses, setCampuses] = useState(2);
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");

  const gross = students * RATE;
  const tier = tierFor(students);
  const discount = Math.round(gross * (tier.pct / 100));
  const netStudent = gross - discount;
  const campusFloor = campuses * CAMPUS_MIN;
  const floorApplied = campusFloor > netStudent;
  const monthly = Math.max(netStudent, campusFloor);
  const onboarding = billing === "annual" ? 0 : campuses * ONBOARDING_PER_CAMPUS;
  const firstMonth = monthly + onboarding;
  const annualTotal = monthly * 12;
  const studentFill = ((students - MIN_STUDENTS) / (MAX_STUDENTS - MIN_STUDENTS)) * 100;
  const campusFill = ((campuses - 1) / (15 - 1)) * 100;

  return (
    <div className="sg-calc">
      <div className="sg-calc-controls">
        <div className="sg-calc-field">
          <div className="sg-calc-label">
            <span>Active Students</span>
            <b>{students.toLocaleString("en-PK")}</b>
          </div>
          <input
            className="sg-range"
            type="range"
            min={MIN_STUDENTS}
            max={MAX_STUDENTS}
            step={25}
            value={students}
            onChange={(event) => setStudents(Number(event.target.value))}
            style={{ "--fill": `${studentFill}%` } as React.CSSProperties}
            aria-label="Number of active students"
          />
          <div className="sg-range-scale">
            <span>{MIN_STUDENTS}</span>
            <span>{MAX_STUDENTS.toLocaleString("en-PK")}+</span>
          </div>
          <p className="sg-calc-hint">Only students marked active are billed.</p>
        </div>

        <div className="sg-calc-field">
          <div className="sg-calc-label">
            <span>Campuses</span>
            <b>{campuses}</b>
          </div>
          <input
            className="sg-range"
            type="range"
            min={1}
            max={15}
            step={1}
            value={campuses}
            onChange={(event) => setCampuses(Number(event.target.value))}
            style={{ "--fill": `${campusFill}%` } as React.CSSProperties}
            aria-label="Number of campuses"
          />
          <div className="sg-range-scale">
            <span>1</span>
            <span>15</span>
          </div>
          <p className="sg-calc-hint">Each campus is onboarded and billed separately.</p>
        </div>

        <div className="sg-calc-field">
          <div className="sg-calc-label">
            <span>Billing</span>
          </div>
          <div className="sg-segmented" role="group" aria-label="Billing period">
            <button
              type="button"
              className={billing === "monthly" ? "on" : undefined}
              onClick={() => setBilling("monthly")}
            >
              Monthly
            </button>
            <button
              type="button"
              className={billing === "annual" ? "on" : undefined}
              onClick={() => setBilling("annual")}
            >
              Annual Prepay
            </button>
          </div>
          <p className="sg-calc-hint">
            {billing === "annual"
              ? "Annual prepay waives the one-time onboarding fee."
              : "The onboarding fee is charged once per campus."}
          </p>
        </div>

        <div className="sg-calc-assumptions">
          <p>
            <span>Rate per active student</span>
            <b>PKR 20 / month</b>
          </p>
          <p>
            <span>Campus minimum</span>
            <b>PKR 6,000 / month</b>
          </p>
          <p>
            <span>Onboarding (one-time)</span>
            <b>PKR 25,000 / campus</b>
          </p>
          <p>
            <span>Volume discount</span>
            <b>Up to 20%</b>
          </p>
        </div>
      </div>

      <div className="sg-calc-summary">
        <span className="sg-summary-label">Estimated Monthly</span>
        <div className="sg-summary-total">
          <b key={monthly}>{pkr(monthly)}</b>
          <span>/ month</span>
        </div>
        <p className="sg-summary-sub">
          {students.toLocaleString("en-PK")} active students · {campuses}{" "}
          {campuses === 1 ? "campus" : "campuses"}
        </p>

        <span className="sg-summary-badge">
          <i />
          Billed on active students only
        </span>

        <div className="sg-breakdown">
          <div className="sg-breakdown-row">
            <span>Student billing ({students.toLocaleString("en-PK")} × PKR 20)</span>
            <b>{pkr(gross)}</b>
          </div>

          {tier.pct > 0 ? (
            <div className="sg-breakdown-row">
              <span>Volume discount ({tier.pct}%)</span>
              <b>− {pkr(discount)}</b>
            </div>
          ) : null}

          {floorApplied ? (
            <div className="sg-breakdown-row">
              <span>
                Campus minimum top-up ({campuses} {campuses === 1 ? "campus" : "campuses"})
              </span>
              <b>+ {pkr(campusFloor - netStudent)}</b>
            </div>
          ) : null}

          <div className="sg-breakdown-row">
            <span>One-time onboarding ({campuses} {campuses === 1 ? "campus" : "campuses"})</span>
            <b>{billing === "annual" ? "Waived" : pkr(onboarding)}</b>
          </div>

          <div className="sg-breakdown-row is-total">
            <span>{billing === "annual" ? "Annual subscription" : "Due first month"}</span>
            <b>{billing === "annual" ? pkr(annualTotal) : pkr(firstMonth)}</b>
          </div>
        </div>

        <a href="#demo" className="sg-btn sg-btn-emerald sg-btn-block sg-summary-cta">
          Book A Live Demo <ArrowRight size={16} />
        </a>

        <p className="sg-summary-note">
          Transparent per-active-student pricing. No packages, feature tiers or per-module fees.
          The campus minimum only applies to very small campuses. Final quote is confirmed after a
          short demo.
        </p>
      </div>
    </div>
  );
}
