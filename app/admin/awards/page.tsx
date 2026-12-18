"use client";

import { useEffect, useState } from "react";
import { Trophy, Loader2, AlertCircle, Check, X, Eye, EyeOff } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { AWARD_CATEGORIES } from "@/lib/awards";
import { cn } from "@/lib/utils";

/**
 * Running the Couples Awards.
 *
 * Nominations are moderated before they reach the ballot: a form anyone
 * signed in can write onto needs a person between it and the screen that
 * gets read out at the awards evening.
 */

type Nom = {
  id: string;
  categoryId: string;
  nomineeName: string;
  congregation: string | null;
  reason: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  votes: number;
  createdAt: string;
};

type Win = {
  nominations_open_at: string | null;
  nominations_close_at: string | null;
  voting_open_at: string | null;
  voting_close_at: string | null;
  results_visible: boolean;
};

const local = (iso: string | null) => (iso ? iso.slice(0, 16) : "");

export default function AdminAwardsPage() {
  const [noms, setNoms] = useState<Nom[]>([]);
  const [win, setWin] = useState<Win | null>(null);
  const [phase, setPhase] = useState("BEFORE");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [tab, setTab] = useState<"PENDING" | "APPROVED" | "REJECTED">("PENDING");

  async function load() {
    try {
      const res = await fetch("/api/admin/awards");
      const b = await res.json().catch(() => null);
      if (!res.ok) setError(b?.error ?? "Could not load the awards.");
      else {
        setNoms(b.nominations ?? []);
        setWin(b.window ?? null);
        setPhase(b.phase ?? "BEFORE");
        setError(null);
      }
    } catch {
      setError("Could not reach the server.");
    }
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  async function patch(body: Record<string, unknown>, key: string) {
    setBusy(key);
    await fetch("/api/admin/awards", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    await load();
    setBusy(null);
  }

  const shown = noms.filter((n) => n.status === tab);
  const counts = {
    PENDING: noms.filter((n) => n.status === "PENDING").length,
    APPROVED: noms.filter((n) => n.status === "APPROVED").length,
    REJECTED: noms.filter((n) => n.status === "REJECTED").length,
  };

  return (
    <div>
      <PageHeader
        title="Couples Awards"
        description="Moderate nominations, run the ballot, and publish the result."
      />

      {error ? (
        <Card className="mb-4 flex items-start gap-3 border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </Card>
      ) : null}

      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-navy-900">The ballot is {phase.toLowerCase()}</h2>
            <p className="mt-0.5 text-sm text-navy-500">
              Couples can nominate while nominating, and vote while voting.
              Move the times to match the programme on the day.
            </p>
          </div>
          <Button
            variant={win?.results_visible ? "outline" : "brand"}
            size="sm"
            disabled={busy === "results"}
            onClick={() =>
              void patch(
                { action: "window", resultsVisible: !win?.results_visible },
                "results",
              )
            }
          >
            {win?.results_visible ? (
              <>
                <EyeOff className="size-4" /> Hide results
              </>
            ) : (
              <>
                <Eye className="size-4" /> Publish results
              </>
            )}
          </Button>
        </div>

        <form
          className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const iso = (k: string) => {
              const v = String(fd.get(k) ?? "");
              return v ? new Date(v).toISOString() : undefined;
            };
            void patch(
              {
                action: "window",
                nominationsOpenAt: iso("no"),
                nominationsCloseAt: iso("nc"),
                votingOpenAt: iso("vo"),
                votingCloseAt: iso("vc"),
              },
              "window",
            );
          }}
        >
          {[
            { k: "no", label: "Nominations open", v: win?.nominations_open_at },
            { k: "nc", label: "Nominations close", v: win?.nominations_close_at },
            { k: "vo", label: "Voting opens", v: win?.voting_open_at },
            { k: "vc", label: "Voting closes", v: win?.voting_close_at },
          ].map((f) => (
            <div key={f.k}>
              <Label htmlFor={f.k}>{f.label}</Label>
              <Input
                id={f.k}
                name={f.k}
                type="datetime-local"
                defaultValue={local(f.v ?? null)}
              />
            </div>
          ))}
          <div className="sm:col-span-2 xl:col-span-4">
            <Button type="submit" variant="outline" size="sm" disabled={busy === "window"}>
              {busy === "window" ? <Loader2 className="size-4 animate-spin" /> : null}
              Save times
            </Button>
          </div>
        </form>
      </Card>

      <Card className="mt-4 p-4">
        <div className="flex flex-wrap gap-2">
          {(["PENDING", "APPROVED", "REJECTED"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors",
                tab === t
                  ? "bg-brand-500 text-white"
                  : "bg-navy-50 text-navy-600 hover:bg-navy-100",
              )}
            >
              {t.charAt(0) + t.slice(1).toLowerCase()} ({counts[t]})
            </button>
          ))}
        </div>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-navy-500">
          <Loader2 className="size-5 animate-spin" />
        </div>
      ) : shown.length === 0 ? (
        <Card className="mt-4 px-6 py-14 text-center">
          <Trophy className="mx-auto size-8 text-navy-300" />
          <p className="mt-3 font-semibold text-navy-800">
            {tab === "PENDING"
              ? "Nothing waiting for review"
              : `No ${tab.toLowerCase()} nominations`}
          </p>
          <p className="mt-1 text-sm text-navy-500">
            Nominations couples submit at the conference appear here.
          </p>
        </Card>
      ) : (
        <div className="mt-4 space-y-3">
          {shown.map((n) => {
            const cat = AWARD_CATEGORIES.find((c) => c.id === n.categoryId);
            return (
              <Card key={n.id} className="flex flex-wrap items-start gap-4 p-5">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                    {cat?.name ?? n.categoryId}
                  </p>
                  <p className="mt-1 font-bold text-navy-900">{n.nomineeName}</p>
                  {n.congregation ? (
                    <p className="text-sm text-navy-500">{n.congregation}</p>
                  ) : null}
                  {n.reason ? (
                    <p className="mt-2 rounded-lg bg-navy-50 p-3 text-sm text-navy-700">
                      {n.reason}
                    </p>
                  ) : null}
                </div>

                <div className="flex shrink-0 flex-col items-end gap-2">
                  {n.status === "APPROVED" ? (
                    <Badge tone="navy">
                      {n.votes} vote{n.votes === 1 ? "" : "s"}
                    </Badge>
                  ) : null}
                  <div className="flex gap-2">
                    {n.status !== "APPROVED" ? (
                      <Button
                        variant="brand"
                        size="sm"
                        disabled={busy === n.id}
                        onClick={() =>
                          void patch(
                            { action: "moderate", id: n.id, status: "APPROVED" },
                            n.id,
                          )
                        }
                      >
                        <Check className="size-4" /> Approve
                      </Button>
                    ) : null}
                    {n.status !== "REJECTED" ? (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={busy === n.id}
                        onClick={() =>
                          void patch(
                            { action: "moderate", id: n.id, status: "REJECTED" },
                            n.id,
                          )
                        }
                      >
                        <X className="size-4" /> Reject
                      </Button>
                    ) : null}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
