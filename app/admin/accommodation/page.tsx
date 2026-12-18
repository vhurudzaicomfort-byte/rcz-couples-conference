"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { Search, Loader2, AlertCircle, Bed, KeyRound, X } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select, Label } from "@/components/ui/input";
import { CONFERENCE } from "@/lib/conference";
import { usd } from "@/lib/utils";

/**
 * Rooming.
 *
 * Lists every couple who needs a room, allocated or not — the useful
 * question here is who still has nowhere to sleep, and a list of
 * allocations alone cannot answer it.
 */
type Row = {
  id: string;
  ref: string;
  couple: string;
  congregation: string;
  accommodation: string;
  venue: string | null;
  room_number: string | null;
  room_type: string | null;
  allocated_at: string | null;
  paid_cents: number;
  total_cents: number;
};

export default function AccommodationPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [view, setView] = useState<"all" | "allocated" | "waiting">("all");
  const [allocating, setAllocating] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  async function reload() {
    const res = await fetch("/api/admin/rooms");
    const b = await res.json().catch(() => null);
    if (res.ok) setRows(b.rooms ?? []);
  }

  /**
   * The "rooms only after the fee is settled in full" rule lives in the
   * database transaction, not here, so it holds however the allocation is
   * attempted. This form just reports what the server decided.
   */
  async function allocate(id: string, form: HTMLFormElement) {
    setBusy(true);
    setNote(null);
    const fd = new FormData(form);
    try {
      const res = await fetch(`/api/admin/registrations/${id}/room`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          venue: String(fd.get("venue") ?? ""),
          roomNumber: String(fd.get("roomNumber") ?? ""),
          roomType: String(fd.get("roomType") ?? "") || undefined,
        }),
      });
      const b = await res.json().catch(() => null);
      if (res.ok) {
        setNote("Room allocated. The couple has been emailed.");
        setAllocating(null);
        await reload();
      } else {
        setNote(b?.error ?? "Could not allocate that room.");
      }
    } catch {
      setNote("Could not reach the server.");
    }
    setBusy(false);
  }

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/rooms");
        const b = await res.json().catch(() => null);
        if (!res.ok) setError(b?.error ?? "Could not load rooming.");
        else setRows(b.rooms ?? []);
      } catch {
        setError("Could not reach the server.");
      }
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return rows.filter((r) => {
      const matches =
        !s ||
        r.couple.toLowerCase().includes(s) ||
        r.ref.toLowerCase().includes(s) ||
        (r.room_number ?? "").toLowerCase().includes(s);
      const inView =
        view === "all" ||
        (view === "allocated" ? Boolean(r.room_number) : !r.room_number);
      return matches && inView;
    });
  }, [rows, q, view]);

  const allocated = rows.filter((r) => r.room_number).length;

  return (
    <div>
      <PageHeader
        title="Accommodation"
        description="Who has a room, and who is still waiting for one."
      />

      {note ? (
        <Card className="mb-4 flex items-start gap-3 border-brand-200 bg-brand-50 p-4 text-sm text-brand-800">
          <KeyRound className="mt-0.5 size-4 shrink-0" />
          {note}
        </Card>
      ) : null}

      {error ? (
        <Card className="mb-4 flex items-start gap-3 border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </Card>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">
            Couples
          </p>
          <p className="mt-2 text-3xl font-extrabold text-navy-900">{rows.length}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">
            Rooms allocated
          </p>
          <p className="mt-2 text-3xl font-extrabold text-navy-900">{allocated}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">
            Awaiting a room
          </p>
          <p className="mt-2 text-3xl font-extrabold text-navy-900">
            {rows.length - allocated}
          </p>
        </Card>
      </div>

      <Card className="mt-4 p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-navy-400" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by couple, reference or room…"
              className="pl-10"
              aria-label="Search rooming"
            />
          </div>
          <Select
            value={view}
            onChange={(e) => setView(e.target.value as typeof view)}
            className="sm:w-52"
            aria-label="Filter"
          >
            <option value="all">All couples</option>
            <option value="allocated">Allocated</option>
            <option value="waiting">Awaiting a room</option>
          </Select>
        </div>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-navy-500">
          <Loader2 className="size-5 animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <Card className="mt-4 px-6 py-14 text-center">
          <Bed className="mx-auto size-8 text-navy-300" />
          <p className="mt-3 font-semibold text-navy-800">
            {rows.length === 0 ? "No couples registered yet" : "Nothing matches"}
          </p>
        </Card>
      ) : (
        <Card className="mt-4 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="text-xs font-semibold uppercase tracking-wide text-navy-400">
                  <th className="px-5 py-3">Couple</th>
                  <th className="px-5 py-3">Chose</th>
                  <th className="px-5 py-3">Room</th>
                  <th className="px-5 py-3">Payment</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-100 border-t border-navy-100">
                {filtered.map((r) => {
                  const settled = r.paid_cents >= r.total_cents && r.total_cents > 0;
                  return (
                    <Fragment key={r.ref}>
                    <tr className="transition-colors hover:bg-navy-50/60">
                      <td className="px-5 py-3.5">
                        <p className="text-sm font-bold text-navy-900">{r.couple}</p>
                        <p className="text-xs text-navy-400">
                          {r.ref} · {r.congregation}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-navy-600">
                        {r.accommodation || "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        {r.room_number ? (
                          <>
                            <p className="text-sm font-bold text-navy-900">
                              {r.room_number}
                            </p>
                            <p className="text-xs text-navy-400">
                              {r.venue}
                              {r.room_type ? ` · ${r.room_type}` : ""}
                            </p>
                          </>
                        ) : (
                          <Badge tone="orange">Awaiting</Badge>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-sm font-semibold text-navy-800">
                          {usd(r.paid_cents / 100)}
                          <span className="font-medium text-navy-400">
                            {" "}
                            / {usd(r.total_cents / 100)}
                          </span>
                        </p>
                        {!settled ? (
                          <p className="text-xs text-navy-400">
                            Rooms follow full payment
                          </p>
                        ) : null}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {r.room_number ? null : settled ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setAllocating(allocating === r.id ? null : r.id)
                            }
                          >
                            {allocating === r.id ? (
                              <>
                                <X className="size-4" /> Cancel
                              </>
                            ) : (
                              <>
                                <KeyRound className="size-4" /> Allocate
                              </>
                            )}
                          </Button>
                        ) : (
                          <span className="text-xs text-navy-400">
                            Not payable yet
                          </span>
                        )}
                      </td>
                    </tr>

                    {allocating === r.id ? (
                      <tr>
                        <td colSpan={5} className="bg-navy-50/60 px-5 py-4">
                          <form
                            className="flex flex-wrap items-end gap-3"
                            onSubmit={(e) => {
                              e.preventDefault();
                              void allocate(r.id, e.currentTarget);
                            }}
                          >
                            <div className="w-56">
                              <Label htmlFor={`v-${r.id}`}>Venue</Label>
                              <Input
                                id={`v-${r.id}`}
                                name="venue"
                                required
                                defaultValue={CONFERENCE.venue}
                              />
                            </div>
                            <div className="w-36">
                              <Label htmlFor={`rn-${r.id}`}>Room number</Label>
                              <Input id={`rn-${r.id}`} name="roomNumber" required />
                            </div>
                            <div className="w-44">
                              <Label htmlFor={`rt-${r.id}`}>Room type</Label>
                              <Input
                                id={`rt-${r.id}`}
                                name="roomType"
                                placeholder="Optional"
                              />
                            </div>
                            <Button type="submit" variant="brand" disabled={busy}>
                              {busy ? <Loader2 className="size-4 animate-spin" /> : null}
                              Allocate room
                            </Button>
                          </form>
                        </td>
                      </tr>
                    ) : null}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
