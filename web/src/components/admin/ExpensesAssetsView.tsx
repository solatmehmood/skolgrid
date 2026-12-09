"use client";

import React, { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import {
  useAdmin,
  type CampusAsset,
  type CampusExpense,
} from "@/lib/services/adminStore";
import {
  downloadCSV,
  exportPrintPDF,
  formatDate,
  formatPKR,
} from "@/lib/utils/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { DatePicker } from "@/components/ui/DatePicker";
import { Drawer } from "@/components/ui/Drawer";
import { ExportButtons } from "@/components/ui/ExportButtons";
import { useToast } from "@/components/ui/ToastProvider";

export function ExpensesAssetsView() {
  const { expenses, assets, addExpense, addAsset } = useAdmin();
  const { toast } = useToast();

  const [tab, setTab] = useState<"expenses" | "assets">("expenses");
  const [month, setMonth] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Expense fields
  const [expTitle, setExpTitle] = useState("");
  const [expCat, setExpCat] = useState<CampusExpense["category"]>("Utilities");
  const [expAmt, setExpAmt] = useState(15000);
  const [expDate, setExpDate] = useState("2026-12-08");

  // Asset fields
  const [astName, setAstName] = useState("");
  const [astCat, setAstCat] = useState<CampusAsset["category"]>("IT & Labs");
  const [astQty, setAstQty] = useState(1);
  const [astVal, setAstVal] = useState(50000);

  const filteredExpenses = useMemo(
    () => expenses.filter((e) => !month || e.month === month),
    [expenses, month]
  );

  const handleSave = () => {
    if (tab === "expenses") {
      if (!expTitle.trim() || expAmt <= 0) {
        toast("Enter a valid expense title and PKR amount.", "error");
        return;
      }
      addExpense({
        month: expDate.slice(0, 7),
        date: expDate,
        category: expCat,
        title: expTitle.trim(),
        amountPKR: expAmt,
        status: "Paid",
      });
      setExpTitle("");
      toast("Expense recorded.", "ok");
    } else {
      if (!astName.trim() || astVal <= 0) {
        toast("Enter a valid asset name and PKR value.", "error");
        return;
      }
      addAsset({
        name: astName.trim(),
        category: astCat,
        qty: astQty,
        valuePKR: astVal,
        condition: "Good",
      });
      setAstName("");
      toast("Asset added to register.", "ok");
    }
    setDrawerOpen(false);
  };

  const handleCSV = () => {
    if (tab === "expenses") {
      downloadCSV("skolgrid-expenses.csv", [
        ["Date", "Category", "Title", "Amount (PKR)", "Status"],
        ...filteredExpenses.map((e) => [
          e.date,
          e.category,
          e.title,
          e.amountPKR,
          e.status,
        ]),
      ]);
    } else {
      downloadCSV("skolgrid-assets.csv", [
        ["Asset", "Category", "Qty", "Value (PKR)", "Condition"],
        ...assets.map((a) => [a.name, a.category, a.qty, a.valuePKR, a.condition]),
      ]);
    }
    toast("CSV exported.", "ok");
  };

  const handlePDF = () => {
    if (tab === "expenses") {
      exportPrintPDF(
        "Campus Expenses Register",
        `Campus 1 — DHA · ${filteredExpenses.length} entries`,
        ["Date", "Category", "Title", "Amount", "Status"],
        filteredExpenses.map((e) => [
          formatDate(e.date),
          e.category,
          e.title,
          formatPKR(e.amountPKR),
          e.status,
        ])
      );
    } else {
      exportPrintPDF(
        "Campus Fixed Assets Register",
        `Campus 1 — DHA · ${assets.length} asset groups`,
        ["Asset", "Category", "Qty", "Value", "Condition"],
        assets.map((a) => [
          a.name,
          a.category,
          a.qty,
          formatPKR(a.valuePKR),
          a.condition,
        ])
      );
    }
  };

  const expColumns: Column<CampusExpense>[] = [
    {
      key: "date",
      header: "Date",
      render: (e) => <span className="text-[12.5px] text-ink-2">{formatDate(e.date)}</span>,
    },
    {
      key: "cat",
      header: "Category",
      render: (e) => <Badge tone="blue">{e.category}</Badge>,
    },
    {
      key: "title",
      header: "Description",
      render: (e) => <span className="font-semibold text-ink">{e.title}</span>,
    },
    {
      key: "amt",
      header: "Amount (PKR)",
      render: (e) => <span className="font-semibold text-ink">{formatPKR(e.amountPKR)}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (e) => (
        <Badge tone={e.status === "Paid" ? "green" : "amber"}>{e.status}</Badge>
      ),
    },
  ];

  const assetColumns: Column<CampusAsset>[] = [
    {
      key: "name",
      header: "Asset",
      render: (a) => <span className="font-semibold text-ink">{a.name}</span>,
    },
    {
      key: "cat",
      header: "Category",
      render: (a) => <Badge tone="navy">{a.category}</Badge>,
    },
    {
      key: "qty",
      header: "Quantity",
      render: (a) => <span className="font-mono font-semibold text-ink">{a.qty}</span>,
    },
    {
      key: "val",
      header: "Total Value (PKR)",
      render: (a) => <span className="font-semibold text-ink">{formatPKR(a.valuePKR)}</span>,
    },
    {
      key: "cond",
      header: "Condition",
      render: (a) => (
        <Badge tone={a.condition === "Good" ? "green" : "amber"}>
          {a.condition}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Expenses &amp; Assets
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Track monthly campus operational expenses and fixed assets in PKR.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ExportButtons onCSV={handleCSV} onPDF={handlePDF} />
          <Button onClick={() => setDrawerOpen(true)}>
            <Plus className="h-4 w-4" />
            {tab === "expenses" ? "Add Expense" : "Add Asset"}
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 shadow-sg-xs">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTab("expenses")}
            className={`rounded-lg px-3 py-1.5 text-[12.5px] font-semibold transition ${
              tab === "expenses"
                ? "bg-navy text-white"
                : "bg-fill-2 text-ink-2 hover:bg-fill"
            }`}
          >
            Campus Expenses ({filteredExpenses.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("assets")}
            className={`rounded-lg px-3 py-1.5 text-[12.5px] font-semibold transition ${
              tab === "assets"
                ? "bg-navy text-white"
                : "bg-fill-2 text-ink-2 hover:bg-fill"
            }`}
          >
            Fixed Assets ({assets.length})
          </button>
        </div>

        {tab === "expenses" ? (
          <DatePicker
            mode="month"
            value={month}
            onChange={setMonth}
            placeholder="Select Month"
            ariaLabel="Filter expenses by month"
          />
        ) : null}
      </div>

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        {tab === "expenses" ? (
          <DataTable
            columns={expColumns}
            data={filteredExpenses}
            rowKey={(e) => e.id}
            emptyText="No expenses recorded for this month."
          />
        ) : (
          <DataTable
            columns={assetColumns}
            data={assets}
            rowKey={(a) => a.id}
          />
        )}
      </section>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={tab === "expenses" ? "Record Campus Expense" : "Add Fixed Asset"}
        subtitle="Campus 1 — DHA financial register."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Entry</Button>
          </>
        }
      >
        {tab === "expenses" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="sg-exp-title"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Expense Description
              </label>
              <input
                id="sg-exp-title"
                type="text"
                value={expTitle}
                onChange={(e) => setExpTitle(e.target.value)}
                className="sg-modal-input"
                placeholder="e.g. Lab Equipment Supplies"
              />
            </div>
            <div>
              <label
                htmlFor="sg-exp-cat"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Category
              </label>
              <select
                id="sg-exp-cat"
                value={expCat}
                onChange={(e) =>
                  setExpCat(e.target.value as CampusExpense["category"])
                }
                className="sg-modal-input"
              >
                <option value="Utilities">Utilities</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Supplies">Supplies</option>
                <option value="Events">Events</option>
                <option value="Salaries">Salaries</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="sg-exp-date"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Date
              </label>
              <input
                id="sg-exp-date"
                type="date"
                value={expDate}
                onChange={(e) => setExpDate(e.target.value)}
                className="sg-modal-input"
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="sg-exp-amt"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Amount (PKR)
              </label>
              <input
                id="sg-exp-amt"
                type="number"
                min={100}
                step={500}
                value={expAmt}
                onChange={(e) => setExpAmt(Number(e.target.value))}
                className="sg-modal-input font-mono"
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="sg-ast-name"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Asset Name
              </label>
              <input
                id="sg-ast-name"
                type="text"
                value={astName}
                onChange={(e) => setAstName(e.target.value)}
                className="sg-modal-input"
                placeholder="e.g. Interactive Whiteboard"
              />
            </div>
            <div>
              <label
                htmlFor="sg-ast-cat"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Category
              </label>
              <select
                id="sg-ast-cat"
                value={astCat}
                onChange={(e) =>
                  setAstCat(e.target.value as CampusAsset["category"])
                }
                className="sg-modal-input"
              >
                <option value="IT & Labs">IT &amp; Labs</option>
                <option value="Furniture">Furniture</option>
                <option value="Sports">Sports</option>
                <option value="Facility">Facility</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="sg-ast-qty"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Quantity
              </label>
              <input
                id="sg-ast-qty"
                type="number"
                min={1}
                value={astQty}
                onChange={(e) => setAstQty(Number(e.target.value))}
                className="sg-modal-input font-mono"
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="sg-ast-val"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Total Value (PKR)
              </label>
              <input
                id="sg-ast-val"
                type="number"
                min={1000}
                step={1000}
                value={astVal}
                onChange={(e) => setAstVal(Number(e.target.value))}
                className="sg-modal-input font-mono"
              />
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
