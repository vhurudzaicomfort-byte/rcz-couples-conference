"use client";

import { useMemo, useState } from "react";
import { Search, Download, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { cn, usd, initials } from "@/lib/utils";
import { DEMO_REGISTRATIONS, type RegistrationStatus } from "@/lib/demo";

type Status = RegistrationStatus;

type Registration = {
  coupleId: string;
  name: string;
  congregation: string;
  city: string;
  paid: number;
  total: number;
  status: Status;
};

const REGISTRATIONS: Registration[] = DEMO_REGISTRATIONS.map((r) => ({
  coupleId: r.coupleId,
  name: r.name,
  congregation: r.congregation,
  city: r.city,
  paid: r.paid,
  total: r.total,
  status: r.status,
}));

const STATUS_TONE = {
  Verified: "green",
  "Deposit verified": "navy",
  "Pending verification": "orange",
  Rejected: "red",
} as const;

export default function AdminAttendeesPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | Status>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return REGISTRATIONS.filter((r) => {
      const matchesQuery =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.coupleId.toLowerCase().includes(q);
      const matchesStatus = status === "all" || r.status === status;
      return matchesQuery && matchesStatus;
    });
  }, [query, status]);

  return (
    <div>
      <PageHeader
        title="Registrations"
        description="Search, review, and manage every couple registered for RCI 2027."
        actions={
          <>
            <button className={buttonVariants({ variant: "outline", size: "sm" })}>
              <Download className="size-4" /> Export
            </button>
            <button className={buttonVariants({ variant: "brand", size: "sm" })}>
              <Plus className="size-4" /> Add registration
            </button>
          </>
        }
      />

      {/* Toolbar */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-navy-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by couple name or ID…"
              className="pl-10"
              aria-label="Search registrations"
            />
          </div>
          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value as "all" | Status)}
            aria-label="Filter by status"
            className="sm:w-52"
          >
            <option value="all">All statuses</option>
            <option value="Verified">Verified</option>
            <option value="Deposit verified">Deposit verified</option>
            <option value="Pending verification">Pending verification</option>
            <option value="Rejected">Rejected</option>
          </Select>
        </div>
      </Card>

      {/* Table */}
      <Card className="mt-4 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4">
          <h3 className="font-bold text-navy-900">
            {filtered.length} registration{filtered.length === 1 ? "" : "s"}
          </h3>
          <span className="text-sm text-navy-400">
            {status === "all" ? "All statuses" : status}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-t border-navy-100 text-left">
            <thead>
              <tr className="text-xs font-semibold uppercase tracking-wide text-navy-400">
                <th className="px-5 py-3">Couple</th>
                <th className="px-5 py-3">Congregation</th>
                <th className="px-5 py-3">Payment</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-16 text-center">
                    <p className="text-sm font-semibold text-navy-900">
                      No registrations found
                    </p>
                    <p className="mt-1 text-sm text-navy-500">
                      Try a different search term or clear the status filter.
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((r) => {
                  const pct = (r.paid / r.total) * 100;
                  return (
                    <tr key={r.coupleId} className="transition-colors hover:bg-navy-50/60">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700">
                            {initials(r.name)}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-navy-900">{r.name}</p>
                            <p className="text-xs text-navy-400">{r.coupleId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-sm font-semibold text-navy-700">{r.congregation}</p>
                        <p className="text-xs text-navy-400">{r.city}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-sm font-semibold text-navy-900">
                          {usd(r.paid)}
                          <span className="font-medium text-navy-400"> / {usd(r.total)}</span>
                        </p>
                        <Progress
                          value={pct}
                          tone={pct >= 100 ? "green" : pct > 0 ? "orange" : "navy"}
                          className={cn("mt-1.5 h-1.5 w-32")}
                        />
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={STATUS_TONE[r.status]}>{r.status}</Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Button variant="ghost" size="sm">View</Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-navy-100 px-5 py-4">
          <p className="text-sm text-navy-400">
            Showing {filtered.length} of {REGISTRATIONS.length}
          </p>
          <div className="flex items-center gap-1.5">
            <Button variant="outline" size="sm" disabled>
              <ChevronLeft className="size-4" /> Prev
            </Button>
            <button className={buttonVariants({ variant: "brand", size: "sm", className: "w-9 px-0" })}>
              1
            </button>
            <button className={buttonVariants({ variant: "outline", size: "sm", className: "w-9 px-0" })}>
              2
            </button>
            <button className={buttonVariants({ variant: "outline", size: "sm", className: "w-9 px-0" })}>
              3
            </button>
            <Button variant="outline" size="sm">
              Next <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
