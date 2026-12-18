"use client";

import { useState } from "react";
import { Check, Minus } from "lucide-react";
import {
  SPONSOR_PACKAGES,
  COMPARE_ROWS,
  type PackageId,
} from "@/lib/sponsorship";
import { cn } from "@/lib/utils";

/**
 * Packages, with a comparison grid behind a toggle.
 *
 * Two views of the same thing, because sponsors read in two ways: one
 * decides by reading a package end to end, the other by scanning a row
 * across every tier. Neither view is a summary of the other — the grid is
 * written to line up, the cards are written to be read.
 */

// Diamond carries the most weight on the page and Bronze the least, which is
// the whole point of a tier: the order should be visible before it is read.
const STYLE: Record<PackageId, { ring: string; chip: string; rail: string }> = {
  diamond: {
    ring: "border-brand-300 ring-1 ring-brand-200 shadow-soft",
    chip: "bg-brand-600 text-white",
    rail: "bg-gradient-to-r from-brand-600 via-brand-400 to-brand-200",
  },
  platinum: {
    ring: "border-navy-200 shadow-soft",
    chip: "bg-navy-900 text-white",
    rail: "bg-gradient-to-r from-navy-800 to-navy-400",
  },
  gold: {
    ring: "border-navy-150 border-navy-200",
    chip: "bg-amber-100 text-amber-900",
    rail: "bg-gradient-to-r from-amber-500 to-amber-300",
  },
  silver: {
    ring: "border-navy-100",
    chip: "bg-navy-100 text-navy-800",
    rail: "bg-navy-300",
  },
  bronze: {
    ring: "border-navy-100",
    chip: "bg-navy-100 text-navy-700",
    rail: "bg-navy-200",
  },
};

export function SponsorPackages() {
  const [view, setView] = useState<"details" | "compare">("details");

  return (
    <section className="mt-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-navy-900 sm:text-3xl">
            Sponsorship packages
          </h2>
          <p className="mt-2 max-w-xl text-navy-600">
            Five packages. Amounts are still being set by the committee — the
            benefits are not, so you can see exactly what a partnership
            includes before any figure is discussed.
          </p>
        </div>

        <div className="flex shrink-0 rounded-xl bg-navy-100 p-1">
          {(["details", "compare"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={cn(
                "rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
                view === v
                  ? "bg-white text-navy-900 shadow-sm"
                  : "text-navy-600 hover:text-navy-900",
              )}
            >
              {v === "details" ? "Package details" : "Compare side by side"}
            </button>
          ))}
        </div>
      </div>

      {view === "details" ? <Details /> : <Compare />}
    </section>
  );
}

function Details() {
  return (
    <div className="mt-8 grid gap-5 lg:grid-cols-2">
      {SPONSOR_PACKAGES.map((p, i) => {
        const s = STYLE[p.id];
        return (
          <div
            key={p.id}
            className={cn(
              "flex flex-col overflow-hidden rounded-3xl border bg-white",
              s.ring,
              // Diamond spans both columns: it is the one being sold hardest.
              i === 0 && "lg:col-span-2",
            )}
          >
            <div className={cn("h-1.5 w-full", s.rail)} />
            <div className="flex flex-1 flex-col p-6 sm:p-7">
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider",
                    s.chip,
                  )}
                >
                  {p.name}
                </span>
                <span className="text-2xl font-extrabold text-navy-900">
                  {p.amount}
                </span>
                {p.limit ? (
                  <span className="rounded-full bg-navy-50 px-2.5 py-1 text-xs font-semibold text-navy-600">
                    {p.limit}
                  </span>
                ) : null}
              </div>

              <p className="mt-3 text-navy-600">{p.summary}</p>

              <ul className="mt-5 space-y-2.5">
                {p.benefits.map((b) => (
                  <li key={b} className="flex gap-2.5 text-sm text-navy-700">
                    <Check className="mt-0.5 size-4 shrink-0 text-brand-600" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              {p.choice ? (
                <div className="mt-5 rounded-2xl bg-navy-50/70 p-4">
                  <p className="text-sm font-bold text-navy-900">
                    {p.choice.heading}
                  </p>
                  <ol className="mt-2.5 space-y-1.5">
                    {p.choice.options.map((o, n) => (
                      <li key={o} className="flex gap-2.5 text-sm text-navy-700">
                        <span className="font-bold text-brand-600">{n + 1}.</span>
                        <span>{o}</span>
                      </li>
                    ))}
                  </ol>
                  <p className="mt-3 text-xs text-navy-500">
                    The conference sources and brands the item; artwork comes
                    to you for sign-off first.
                  </p>
                </div>
              ) : null}

              <div className="mt-5 border-t border-navy-100 pt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-navy-400">
                  Your logo appears on
                </p>
                <ul className="mt-2.5 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
                  {p.placements.map((pl) => (
                    <li key={pl} className="flex gap-2 text-sm text-navy-600">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-400" />
                      <span>{pl}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Compare() {
  return (
    <div className="mt-8 overflow-x-auto rounded-3xl border border-navy-100">
      <table className="w-full min-w-[860px] border-collapse bg-white text-sm">
        <thead>
          <tr className="bg-navy-900 text-white">
            <th className="sticky left-0 z-10 bg-navy-900 px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider">
              Benefit
            </th>
            {SPONSOR_PACKAGES.map((p) => (
              <th
                key={p.id}
                className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider"
              >
                {p.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {COMPARE_ROWS.map((row, i) => (
            <tr
              key={row.label}
              className={cn("border-b border-navy-100", i % 2 === 1 && "bg-navy-50/40")}
            >
              <th
                scope="row"
                className={cn(
                  "sticky left-0 z-10 px-5 py-3 text-left font-semibold text-navy-800",
                  i % 2 === 1 ? "bg-[#f7f9fc]" : "bg-white",
                )}
              >
                {row.label}
              </th>
              {SPONSOR_PACKAGES.map((p) => {
                const v = row.values[p.id];
                const empty = v === "—";
                return (
                  <td
                    key={p.id}
                    className={cn(
                      "px-5 py-3 align-top",
                      empty ? "text-navy-300" : "text-navy-700",
                    )}
                  >
                    {empty ? <Minus className="size-4" aria-label="Not included" /> : v}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
