"use client";

import { useMemo, useState } from "react";
import { Printer, IdCard, Search, AlertTriangle, Check } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Lanyard } from "@/components/credentials/lanyard";
import { Wristband } from "@/components/credentials/wristband";
import {
  DEMO_REGISTRATIONS,
  isCredentialEligible,
  toCredentialRegistration,
  type DemoRegistration,
} from "@/lib/demo";
import { issueCredentials, type CredentialFormat } from "@/lib/credentials";
import { cn } from "@/lib/utils";

const STATUS_TONE: Record<DemoRegistration["status"], "green" | "orange" | "red" | "brand"> = {
  Verified: "green",
  "Deposit verified": "brand",
  "Pending verification": "orange",
  Rejected: "red",
};

export default function CredentialsPage() {
  const [format, setFormat] = useState<CredentialFormat>("lanyard");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(DEMO_REGISTRATIONS.filter(isCredentialEligible).map((r) => r.coupleId)),
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DEMO_REGISTRATIONS;
    return DEMO_REGISTRATIONS.filter((r) =>
      [r.name, r.coupleId, r.congregation, r.city]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [query]);

  const eligibleIds = useMemo(
    () => DEMO_REGISTRATIONS.filter(isCredentialEligible).map((r) => r.coupleId),
    [],
  );

  /**
   * Credentials for every selected, eligible registration. Issuance is
   * deterministic, so re-printing a batch reproduces exactly the same
   * codes — a reprint never invalidates a badge already in someone's hand.
   */
  const credentials = useMemo(
    () =>
      DEMO_REGISTRATIONS.filter(
        (r) => selected.has(r.coupleId) && isCredentialEligible(r),
      ).flatMap((r) => issueCredentials(toCredentialRegistration(r))),
    [selected],
  );

  const toggle = (id: string) =>
    setSelected((prev) => {
      const nextSet = new Set(prev);
      if (nextSet.has(id)) nextSet.delete(id);
      else nextSet.add(id);
      return nextSet;
    });

  const allEligibleSelected = eligibleIds.every((id) => selected.has(id));

  const blockedCount = DEMO_REGISTRATIONS.filter(
    (r) => selected.has(r.coupleId) && !isCredentialEligible(r),
  ).length;

  return (
    <div>
      <div className="print-hide">
        <PageHeader
          title="Lanyards & wristbands"
          description="Issue and print conference credentials. One credential per person — a couple receives two. Codes are deterministic, so reprinting never changes a badge already issued."
          actions={
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setSelected(allEligibleSelected ? new Set() : new Set(eligibleIds))
                }
              >
                {allEligibleSelected ? "Clear selection" : "Select all eligible"}
              </Button>
              <Button
                variant="brand"
                size="sm"
                onClick={() => window.print()}
                disabled={credentials.length === 0}
              >
                <Printer className="size-4" />
                Print {credentials.length > 0 ? `(${credentials.length})` : ""}
              </Button>
            </>
          }
        />

        {/* Format switch */}
        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          <FormatCard
            active={format === "lanyard"}
            onClick={() => setFormat("lanyard")}
            title="Lanyard"
            detail="95 × 135 mm · 4 per A4 sheet (portrait)"
          />
          <FormatCard
            active={format === "wristband"}
            onClick={() => setFormat("wristband")}
            title="Wristband"
            detail="245 × 25 mm · 7 per A4 sheet (landscape)"
          />
        </div>

        {/* Selection table */}
        <Card className="mb-6 p-0">
          <div className="border-b border-navy-100 p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-navy-400" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, couple ID, congregation or city"
                className="pl-9"
                aria-label="Search registrations"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-navy-100 text-left text-xs font-semibold uppercase tracking-wider text-navy-400">
                  <th className="p-3 pl-4">Print</th>
                  <th className="p-3">Couple</th>
                  <th className="p-3">Couple ID</th>
                  <th className="p-3">Congregation</th>
                  <th className="p-3">Payment</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const eligible = isCredentialEligible(r);
                  return (
                    <tr
                      key={r.coupleId}
                      className={cn(
                        "border-b border-navy-50 last:border-0",
                        !eligible && "bg-navy-50/40",
                      )}
                    >
                      <td className="p-3 pl-4">
                        <input
                          type="checkbox"
                          checked={selected.has(r.coupleId)}
                          disabled={!eligible}
                          onChange={() => toggle(r.coupleId)}
                          aria-label={`Print credentials for ${r.name}`}
                          className="size-4 rounded border-navy-300 text-brand-600 focus:ring-brand-500 disabled:opacity-40"
                        />
                      </td>
                      <td className="p-3 font-semibold text-navy-900">
                        {r.name}
                      </td>
                      <td className="p-3 font-mono text-xs text-navy-500">
                        {r.coupleId}
                      </td>
                      <td className="p-3 text-navy-600">{r.congregation}</td>
                      <td className="p-3">
                        <Badge tone={STATUS_TONE[r.status]}>{r.status}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        {blockedCount > 0 && (
          <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-orange-200 bg-orange-50/70 p-4 text-sm text-navy-700">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-orange-600" />
            <span>
              {blockedCount} selected registration
              {blockedCount === 1 ? " is" : "s are"} still awaiting payment
              verification, so no credential is issued for them. Verify the
              proof of payment first.
            </span>
          </div>
        )}

        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-navy-600">
          <IdCard className="size-4 text-brand-600" />
          Print preview — {credentials.length} credential
          {credentials.length === 1 ? "" : "s"}
        </div>
      </div>

      {/*
        Orientation depends on the artefact: a 245 mm wristband only fits
        across a landscape sheet, while lanyards tile better in portrait.
        This rule is emitted after globals.css so it wins the cascade.
      */}
      <style>{`@page { size: A4 ${
        format === "wristband" ? "landscape" : "portrait"
      }; margin: 6mm; }`}</style>

      {/* The sheet itself — this is what reaches the paper. */}
      <div className="credential-sheet" data-credential-sheet={format}>
        {credentials.map((c) =>
          format === "lanyard" ? (
            <Lanyard key={c.code} credential={c} />
          ) : (
            <Wristband key={c.code} credential={c} />
          ),
        )}
      </div>

      {credentials.length === 0 && (
        <div className="print-hide rounded-2xl border border-dashed border-navy-200 bg-navy-50/50 p-10 text-center">
          <p className="text-sm font-semibold text-navy-700">
            No credentials selected
          </p>
          <p className="mt-1 text-sm text-navy-500">
            Select one or more verified registrations above to build a print
            sheet.
          </p>
        </div>
      )}
    </div>
  );
}

function FormatCard({
  active,
  onClick,
  title,
  detail,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  detail: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-2xl border p-4 text-left transition-all",
        active
          ? "border-brand-500 bg-brand-50 ring-2 ring-brand-500/20"
          : "border-navy-200 bg-white hover:border-navy-300",
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-navy-900">{title}</span>
        <span
          className={cn(
            "inline-flex size-5 items-center justify-center rounded-full",
            active ? "bg-brand-500 text-white" : "ring-1 ring-navy-300",
          )}
        >
          {active && <Check className="size-3.5" />}
        </span>
      </div>
      <p className="mt-1.5 text-xs text-navy-500">{detail}</p>
    </button>
  );
}
