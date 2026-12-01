"use client";

import { useState } from "react";
import {
  Handshake,
  Check,
  Paperclip,
  AlertTriangle,
  ArrowRight,
  Clock3,
} from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  WORK_ORDERS,
  nextStatus,
  type WorkOrder,
  type WorkOrderStatus,
} from "@/lib/data/providers";
import { cn } from "@/lib/utils";

const PRIORITY_TONE = {
  Urgent: "red",
  Important: "orange",
  Routine: "neutral",
} as const;

const STATUS_TONE: Record<WorkOrderStatus, "neutral" | "brand" | "orange" | "green"> = {
  Assigned: "neutral",
  Accepted: "brand",
  "In progress": "brand",
  Submitted: "orange",
  Approved: "green",
};

export default function ProviderTasksPage() {
  const [orders, setOrders] = useState<WorkOrder[]>(WORK_ORDERS);

  function advance(id: string) {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== id) return o;
        const next = nextStatus(o.status);
        return next ? { ...o, status: next } : o;
      }),
    );
  }

  function toggleCheck(id: string, index: number) {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id
          ? {
              ...o,
              checklist: o.checklist.map((c, i) =>
                i === index ? { ...c, done: !c.done } : c,
              ),
            }
          : o,
      ),
    );
  }

  function attach(id: string) {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id ? { ...o, evidenceAttached: "evidence-photo.jpg" } : o,
      ),
    );
  }

  const open = orders.filter((o) => o.status !== "Approved");
  const done = orders.filter((o) => o.status === "Approved");

  return (
    <div>
      <PageHeader
        title="Work orders"
        description="Work assigned to you by the conference office. Advance each one as you go; approval is the office's decision."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm font-semibold text-navy-500">Open</p>
          <p className="mt-2 text-2xl font-extrabold text-navy-900">{open.length}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-semibold text-navy-500">Awaiting approval</p>
          <p className="mt-2 text-2xl font-extrabold text-orange-600">
            {orders.filter((o) => o.status === "Submitted").length}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-semibold text-navy-500">Approved</p>
          <p className="mt-2 text-2xl font-extrabold text-green-700">{done.length}</p>
        </Card>
      </div>

      <h2 className="mt-8 text-lg font-bold text-navy-900">Open work orders</h2>
      <div className="mt-3 space-y-4">
        {open.map((o) => {
          const next = nextStatus(o.status);
          const checksDone = o.checklist.every((c) => c.done);
          const evidenceOk = !o.requiresEvidence || !!o.evidenceAttached;
          const canAdvance =
            next !== null && (next !== "Submitted" || (checksDone && evidenceOk));

          return (
            <Card key={o.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-56 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-navy-500">{o.id}</span>
                    <Badge tone={PRIORITY_TONE[o.priority]}>{o.priority}</Badge>
                    <Badge tone={STATUS_TONE[o.status]}>{o.status}</Badge>
                  </div>
                  <h3 className="mt-2 font-bold text-navy-900">{o.title}</h3>
                  <p className="mt-1 text-sm text-navy-500">{o.description}</p>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-navy-500">
                    <Clock3 className="size-3.5" /> Due {o.due}
                  </p>
                </div>
              </div>

              <ul className="mt-4 space-y-2">
                {o.checklist.map((c, i) => (
                  <li key={c.label}>
                    <label className="flex cursor-pointer items-start gap-2.5 text-sm">
                      <input
                        type="checkbox"
                        checked={c.done}
                        onChange={() => toggleCheck(o.id, i)}
                        className="mt-0.5 size-4 rounded border-navy-300 text-brand-600 focus:ring-brand-500"
                      />
                      <span className={cn(c.done ? "text-navy-400 line-through" : "text-navy-700")}>
                        {c.label}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>

              {o.requiresEvidence && (
                <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-navy-100 bg-navy-50/50 p-3">
                  <Paperclip className="size-4 shrink-0 text-navy-400" />
                  {o.evidenceAttached ? (
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-green-700">
                      <Check className="size-4" /> {o.evidenceAttached}
                    </span>
                  ) : (
                    <>
                      <span className="flex-1 text-sm text-navy-600">
                        Evidence is required before this can be submitted.
                      </span>
                      <Button variant="outline" size="sm" onClick={() => attach(o.id)}>
                        Attach evidence
                      </Button>
                    </>
                  )}
                </div>
              )}

              {next && !canAdvance && (
                <p className="mt-3 flex items-start gap-1.5 text-xs text-orange-700">
                  <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                  Complete every checklist item
                  {o.requiresEvidence ? " and attach evidence" : ""} before
                  submitting.
                </p>
              )}

              {next && (
                <div className="mt-4 flex justify-end">
                  <Button
                    variant="brand"
                    size="sm"
                    disabled={!canAdvance}
                    onClick={() => advance(o.id)}
                  >
                    Mark as {next} <ArrowRight className="size-4" />
                  </Button>
                </div>
              )}

              {o.status === "Submitted" && (
                <p className="mt-3 text-xs text-navy-500">
                  Submitted to the conference office — awaiting their approval.
                </p>
              )}
            </Card>
          );
        })}
      </div>

      {done.length > 0 && (
        <>
          <h2 className="mt-8 text-lg font-bold text-navy-900">Approved</h2>
          <div className="mt-3 space-y-3">
            {done.map((o) => (
              <Card key={o.id} className="flex flex-wrap items-center gap-4 p-5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600">
                  <Handshake className="size-5" />
                </span>
                <div className="min-w-48 flex-1">
                  <p className="font-bold text-navy-900">{o.title}</p>
                  <p className="font-mono text-xs text-navy-500">{o.id}</p>
                </div>
                {o.evidenceAttached && (
                  <span className="text-xs text-navy-500">{o.evidenceAttached}</span>
                )}
                <Badge tone="green">Approved</Badge>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
