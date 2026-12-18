"use client";

import { useEffect, useMemo, useState } from "react";
import {
  FileBarChart,
  Download,
  Search,
  FileSpreadsheet,
  Printer,
  Loader2,
  AlertCircle,
  Info,
} from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CONFERENCE } from "@/lib/conference";
import { cn } from "@/lib/utils";

/**
 * Reports.
 *
 * Every report here was previously built from DEMO_REGISTRATIONS, so a
 * treasurer could export a finance reconciliation to Excel, see plausible
 * couples and totals, and take it to a committee. It was fiction in a real
 * .xlsx — worse than a wrong number on screen, because a spreadsheet gets
 * forwarded.
 *
 * The catalogue and every row now come from /api/admin/reports. Excel is
 * generated server-side so the conference logo can be embedded; PDF is the
 * browser's own print, against a stylesheet built for it.
 */

type ReportDefinition = {
  id: string;
  name: string;
  description: string;
  category: string;
  columns: { key: string; label: string; type?: string }[];
  unavailable?: string;
};

type Loaded = ReportDefinition & {
  rows: Record<string, string | number | null>[];
};

function fmt(value: string | number | null, type?: string) {
  if (value === null || value === undefined || value === "") return "—";
  if (type === "money") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(Number(value));
  }
  if (type === "number") return new Intl.NumberFormat().format(Number(value));
  return String(value);
}

export default function ReportsPage() {
  const [catalogue, setCatalogue] = useState<ReportDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");

  const [preview, setPreview] = useState<Loaded | null>(null);
  const [previewing, setPreviewing] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/reports");
        if (!res.ok) {
          const b = await res.json().catch(() => null);
          setError(b?.error ?? "Could not load the report catalogue.");
        } else {
          setCatalogue((await res.json()).reports ?? []);
        }
      } catch {
        setError("Could not reach the server.");
      }
      setLoading(false);
    })();
  }, []);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(catalogue.map((r) => r.category)))],
    [catalogue],
  );

  const filtered = catalogue.filter(
    (r) =>
      (category === "All" || r.category === category) &&
      (query.trim() === "" ||
        `${r.name} ${r.description}`.toLowerCase().includes(query.toLowerCase())),
  );

  async function load(report: ReportDefinition) {
    setPreviewing(report.id);
    try {
      const res = await fetch(`/api/admin/reports/${report.id}`);
      if (res.ok) setPreview(await res.json());
    } finally {
      setPreviewing(null);
    }
  }

  function excel(report: ReportDefinition) {
    // Server-generated so the letterhead and logo are embedded.
    window.location.href = `/api/admin/reports/${report.id}?format=xlsx`;
  }

  async function csv(report: ReportDefinition) {
    const res = await fetch(`/api/admin/reports/${report.id}`);
    if (!res.ok) return;
    const data: Loaded = await res.json();
    const head = data.columns.map((c) => c.label).join(",");
    const body = data.rows
      .map((r) =>
        data.columns
          .map((c) => {
            const v = String(r[c.key] ?? "");
            return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
          })
          .join(","),
      )
      .join("\n");
    const blob = new Blob([`${head}\n${body}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${report.id}-${report.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function pdf(report: ReportDefinition) {
    await load(report);
    // Give the preview a frame to paint before the print dialog takes over.
    setTimeout(() => window.print(), 200);
  }

  return (
    <div>
      <PageHeader
        title="Reports"
        description="Generated live from the conference database. Preview on screen, or download as a branded Excel workbook, CSV or PDF."
      />

      {error ? (
        <Card className="mb-4 flex items-start gap-3 border-red-200 bg-red-50 p-5 text-sm text-red-800 print:hidden">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </Card>
      ) : null}

      <Card className="p-4 print:hidden">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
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

      {loading ? (
        <div className="flex items-center justify-center py-16 text-navy-500 print:hidden">
          <Loader2 className="size-5 animate-spin" />
          <span className="ml-2 text-sm">Loading reports…</span>
        </div>
      ) : null}

      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3 print:hidden">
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

            {r.unavailable ? (
              <p className="mt-3 flex items-start gap-2 rounded-lg bg-navy-50 px-3 py-2 text-xs text-navy-500">
                <Info className="mt-0.5 size-3.5 shrink-0" />
                {r.unavailable}
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void load(r)}
                  disabled={previewing === r.id}
                >
                  {previewing === r.id ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : null}
                  Preview
                </Button>
                <Button variant="brand" size="sm" onClick={() => excel(r)}>
                  <FileSpreadsheet className="size-4" /> Excel
                </Button>
                <Button variant="outline" size="sm" onClick={() => void csv(r)}>
                  <Download className="size-4" /> CSV
                </Button>
                <Button variant="outline" size="sm" onClick={() => void pdf(r)}>
                  <Printer className="size-4" /> PDF
                </Button>
              </div>
            )}
          </Card>
        ))}
      </div>

      {preview ? (
        <Card className="mt-6 p-0 print-report">
          {/* Letterhead — on screen it is quiet, in print it is the header. */}
          <div className="border-b border-navy-100 p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-600">
                  {CONFERENCE.host}
                </p>
                <h2 className="mt-1 text-xl font-extrabold text-navy-900">
                  {preview.name}
                </h2>
                <p className="mt-1 text-sm text-navy-500">
                  {CONFERENCE.name} {CONFERENCE.edition} · {CONFERENCE.dateLabel} ·{" "}
                  {CONFERENCE.venue}, {CONFERENCE.venueRegion}
                </p>
                <p className="mt-1 text-xs text-navy-400">
                  {preview.description} · Generated{" "}
                  {new Date().toLocaleString("en-GB")} · {preview.rows.length} row
                  {preview.rows.length === 1 ? "" : "s"}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="print:hidden"
                onClick={() => setPreview(null)}
              >
                Close
              </Button>
            </div>
          </div>

          {preview.rows.length === 0 ? (
            <p className="p-8 text-center text-sm text-navy-500">
              No records yet for this report.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-navy-900 text-white">
                    {preview.columns.map((c) => (
                      <th
                        key={c.key}
                        className={cn(
                          "whitespace-nowrap px-3 py-2.5 text-left text-xs font-bold uppercase tracking-wider",
                          (c.type === "money" || c.type === "number") &&
                            "text-right",
                        )}
                      >
                        {c.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {preview.rows.map((row, i) => (
                    <tr
                      key={i}
                      className={cn(
                        "border-b border-navy-100",
                        i % 2 === 1 && "bg-navy-50/50",
                      )}
                    >
                      {preview.columns.map((c) => (
                        <td
                          key={c.key}
                          className={cn(
                            "whitespace-nowrap px-3 py-2 text-navy-800",
                            (c.type === "money" || c.type === "number") &&
                              "text-right tabular-nums",
                          )}
                        >
                          {fmt(row[c.key], c.type)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
                {preview.columns.some((c) => c.type === "money") ? (
                  <tfoot>
                    <tr className="border-t-2 border-navy-900 font-extrabold text-navy-900">
                      {preview.columns.map((c, i) => (
                        <td
                          key={c.key}
                          className={cn(
                            "px-3 py-2.5",
                            (c.type === "money" || c.type === "number") &&
                              "text-right tabular-nums",
                          )}
                        >
                          {i === 0
                            ? "Total"
                            : c.type === "money"
                              ? fmt(
                                  preview.rows.reduce(
                                    (sum, r) => sum + Number(r[c.key] ?? 0),
                                    0,
                                  ),
                                  "money",
                                )
                              : ""}
                        </td>
                      ))}
                    </tr>
                  </tfoot>
                ) : null}
              </table>
            </div>
          )}
        </Card>
      ) : null}
    </div>
  );
}
