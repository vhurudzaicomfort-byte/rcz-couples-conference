"use client";

import { useMemo, useState } from "react";
import { FileBarChart, Download, Search, FileSpreadsheet, Printer } from "lucide-react";
import * as XLSX from "xlsx";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  reportCatalogue,
  PAYMENTS,
  AWAITING_PAYMENT,
  ROOMS,
  occupancyByVenue,
  SELF_ARRANGED,
  MEAL_PERIODS,
  DIETARY_TALLY,
  METHOD_LABELS,
  paymentsByMethod,
  registrationById,
  type ReportDefinition,
} from "@/lib/data/operations";
import { DEMO_REGISTRATIONS } from "@/lib/demo";
import { issueCredentials } from "@/lib/credentials";
import { toCredentialRegistration, isCredentialEligible } from "@/lib/demo";
import { cn } from "@/lib/utils";

/** Rows for each report, generated from the same records the UI shows. */
function buildRows(id: string): Record<string, string | number>[] {
  switch (id) {
    case "R01":
      return DEMO_REGISTRATIONS.map((r) => ({
        couple_id: r.coupleId,
        couple: r.name,
        congregation: r.congregation,
        city: r.city,
        status: r.status,
        paid: r.paid,
        total: r.total,
        accommodation: r.accommodation,
      }));
    case "R02": {
      const by = new Map<string, { congregation: string; city: string; couples: number }>();
      for (const r of DEMO_REGISTRATIONS) {
        const e = by.get(r.congregation) ?? { congregation: r.congregation, city: r.city, couples: 0 };
        e.couples += 1;
        by.set(r.congregation, e);
      }
      return [...by.values()];
    }
    case "R03":
      return AWAITING_PAYMENT.map((r) => ({
        couple_id: r.coupleId,
        couple: r.name,
        congregation: r.congregation,
        amount_due: r.total,
        status: r.status,
      }));
    case "R04":
      return PAYMENTS.map((p) => ({
        payment_id: p.id,
        couple_id: p.coupleId,
        couple: p.coupleName,
        method: METHOD_LABELS[p.method],
        reference: p.reference,
        amount: p.amount,
        paid_on: p.paidOn,
        status: p.status,
      }));
    case "R05":
      return DEMO_REGISTRATIONS.filter((r) => r.paid < r.total)
        .map((r) => ({
          couple_id: r.coupleId,
          couple: r.name,
          paid: r.paid,
          total: r.total,
          balance: r.total - r.paid,
        }))
        .sort((a, b) => b.balance - a.balance);
    case "R06": {
      const m = paymentsByMethod();
      return (Object.keys(m) as (keyof typeof m)[]).map((k) => ({
        method: METHOD_LABELS[k],
        payments: m[k].count,
        amount: m[k].amount,
      }));
    }
    case "R07":
      return ROOMS.filter((r) => r.occupiedBy).map((r) => {
        const reg = registrationById(r.occupiedBy!);
        return {
          venue: r.venue,
          room: r.number,
          type: r.type,
          couple_id: reg?.coupleId ?? "",
          couple: reg?.name ?? "",
          congregation: reg?.congregation ?? "",
        };
      });
    case "R08":
      return occupancyByVenue().map((v) => ({
        venue: v.venue,
        total_rooms: v.total,
        occupied: v.occupied,
        available: v.available,
        out_of_service: v.outOfService,
        occupancy_rate: `${v.rate}%`,
      }));
    case "R09":
      return SELF_ARRANGED.map((r) => ({
        couple_id: r.coupleId,
        couple: r.name,
        congregation: r.congregation,
        city: r.city,
      }));
    case "R10":
      return MEAL_PERIODS.map((m) => ({
        day: m.day,
        date: m.date,
        service: m.service,
        serves_at: m.servesAt,
        entitled: m.entitled,
        redeemed: m.redeemed,
      }));
    case "R11":
      return DIETARY_TALLY.map((d) => ({
        requirement: d.requirement,
        heads: d.heads,
        severity: d.severity,
      }));
    case "R12":
      return DEMO_REGISTRATIONS.filter(isCredentialEligible).flatMap((r) =>
        issueCredentials(toCredentialRegistration(r)).map((c) => ({
          couple_id: r.coupleId,
          person: c.fullName,
          credential_code: c.code,
          role: c.role,
          congregation: c.congregation,
        })),
      );
    default:
      return [];
  }
}

function toCsv(rows: Record<string, string | number>[]): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const escape = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => escape(r[h] ?? "")).join(",")),
  ].join("\n");
}

const CATEGORIES = [
  "All",
  "Registrations",
  "Finance",
  "Accommodation",
  "Catering",
  "Attendance",
] as const;

export default function AdminReportsPage() {
  const catalogue = reportCatalogue();
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [query, setQuery] = useState("");
  const [preview, setPreview] = useState<ReportDefinition | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalogue.filter(
      (r) =>
        (category === "All" || r.category === category) &&
        (!q || [r.name, r.description, r.id].join(" ").toLowerCase().includes(q)),
    );
  }, [catalogue, category, query]);

  const previewRows = preview ? buildRows(preview.id) : [];

  /** Real .xlsx, with the report name as the sheet name. */
  function downloadXlsx(report: ReportDefinition) {
    const rows = buildRows(report.id);
    if (rows.length === 0) return;
    const ws = XLSX.utils.json_to_sheet(rows);
    // Size each column to its widest value so the sheet opens readable.
    ws["!cols"] = Object.keys(rows[0]).map((h) => ({
      wch: Math.min(40, Math.max(h.length + 2,
        ...rows.map((r) => String(r[h] ?? "").length + 2))),
    }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, report.id);
    XLSX.writeFile(wb, `${report.id}-${slug(report.name)}.xlsx`);
  }

  /**
   * Branded PDF via the browser's own print-to-PDF — no extra dependency,
   * and the church gets the conference letterhead on every page.
   */
  function downloadPdf(report: ReportDefinition) {
    setPreview(report);
    setTimeout(() => window.print(), 120);
  }

  function slug(s: string) {
    return s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  }

  function download(report: ReportDefinition) {
    const csv = toCsv(buildRows(report.id));
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${report.id}-${slug(report.name)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <PageHeader
        title="Reports"
        description="Every report is generated live from current records. Preview on screen or download as CSV."
      />

      <Card className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors",
                  category === c
                    ? "bg-brand-500 text-white"
                    : "bg-navy-50 text-navy-600 hover:bg-navy-100",
                )}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="relative lg:ml-auto lg:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-navy-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search reports"
              className="pl-10"
              aria-label="Search reports"
            />
          </div>
        </div>
      </Card>

      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((r) => (
          <Card key={r.id} className="flex flex-col p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <FileBarChart className="size-5" />
              </div>
              <Badge tone="navy">{r.category}</Badge>
            </div>
            <h3 className="mt-4 font-bold text-navy-900">{r.name}</h3>
            <p className="mt-1 flex-1 text-sm text-navy-500">{r.description}</p>
            <p className="mt-3 text-xs font-semibold text-navy-400">
              {r.rows} row{r.rows === 1 ? "" : "s"}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm" onClick={() => setPreview(r)}>
                Preview
              </Button>
              <Button variant="brand" size="sm" onClick={() => downloadXlsx(r)}>
                <FileSpreadsheet className="size-4" /> Excel
              </Button>
              <Button variant="outline" size="sm" onClick={() => download(r)}>
                <Download className="size-4" /> CSV
              </Button>
              <Button variant="outline" size="sm" onClick={() => downloadPdf(r)}>
                <Printer className="size-4" /> PDF
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {preview && (
        <Card className="mt-6 p-0 print-report">
          <div className="hidden print:block border-b border-navy-200 p-5">
            <p className="text-sm font-extrabold text-navy-900">
              Reformed Church International
            </p>
            <p className="text-xs font-semibold uppercase tracking-wider text-navy-500">
              Annual Couples Conference 2027 · 9–11 July 2027 · Clevers Lakeside Resort
            </p>
          </div>
          <div className="flex items-center justify-between border-b border-navy-100 p-5">
            <div>
              <h2 className="text-lg font-bold text-navy-900">
                {preview.id} · {preview.name}
              </h2>
              <p className="mt-0.5 text-sm text-navy-500">
                {previewRows.length} row{previewRows.length === 1 ? "" : "s"}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 print-hide">
              <Button variant="ghost" size="sm" onClick={() => setPreview(null)}>
                Close
              </Button>
              <Button variant="outline" size="sm" onClick={() => download(preview)}>
                <Download className="size-4" /> CSV
              </Button>
              <Button variant="brand" size="sm" onClick={() => downloadXlsx(preview)}>
                <FileSpreadsheet className="size-4" /> Excel
              </Button>
              <Button variant="outline" size="sm" onClick={() => window.print()}>
                <Printer className="size-4" /> PDF
              </Button>
            </div>
          </div>
          <div className="overflow-x-auto">
            {previewRows.length === 0 ? (
              <p className="p-8 text-center text-sm text-navy-500">
                This report currently returns no rows.
              </p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-navy-100 text-left text-xs font-semibold uppercase tracking-wider text-navy-400">
                    {Object.keys(previewRows[0]).map((h) => (
                      <th key={h} className="px-5 py-3 whitespace-nowrap">
                        {h.replace(/_/g, " ")}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {previewRows.slice(0, 25).map((row, i) => (
                    <tr key={i} className="border-b border-navy-50 last:border-0">
                      {Object.keys(previewRows[0]).map((h) => (
                        <td key={h} className="px-5 py-2.5 whitespace-nowrap text-navy-700">
                          {String(row[h] ?? "")}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          {previewRows.length > 25 && (
            <p className="border-t border-navy-100 p-4 text-center text-xs text-navy-400">
              Showing the first 25 rows — the CSV contains all{" "}
              {previewRows.length}.
            </p>
          )}
        </Card>
      )}
    </div>
  );
}
