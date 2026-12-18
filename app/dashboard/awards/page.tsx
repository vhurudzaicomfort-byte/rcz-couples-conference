"use client";

import { useEffect, useState } from "react";
import {
  Trophy,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Plus,
} from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { NotYet } from "@/components/app/not-yet";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Label } from "@/components/ui/input";
import { CONFERENCE } from "@/lib/conference";
import { cn } from "@/lib/utils";

/**
 * The Couples Awards, for couples.
 *
 * One nomination and one vote per couple per award, both enforced by the
 * database. The screen hides what is closed, but it is not the control —
 * the API refuses anything outside the window.
 *
 * Vote counts are withheld until the committee publishes results, so an
 * open ballot cannot be read as a leaderboard and nudge later voters.
 */

type Category = {
  id: string;
  name: string;
  blurb: string;
  eligibility: string;
  tone: "honour" | "fun";
};

type Ballot = {
  id: string;
  categoryId: string;
  nomineeName: string;
  congregation: string | null;
  reason: string | null;
  votes: number | null;
};

type State = {
  phase: "BEFORE" | "NOMINATING" | "BETWEEN" | "VOTING" | "CLOSED";
  resultsVisible: boolean;
  categories: Category[];
  ballot: Ballot[];
  myVotes: { categoryId: string; nominationId: string }[];
  nominatedCategories: string[];
};

export default function AwardsPage() {
  const [s, setS] = useState<State | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  async function load() {
    try {
      const res = await fetch("/api/awards");
      const b = await res.json().catch(() => null);
      if (!res.ok) setError(b?.error ?? "Could not load the awards.");
      else {
        setS(b);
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

  async function send(body: Record<string, unknown>, key: string) {
    setBusy(key);
    setNote(null);
    try {
      const res = await fetch("/api/awards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const b = await res.json().catch(() => null);
      setNote(
        res.ok
          ? body.action === "nominate"
            ? "Thank you — your nomination goes to the committee for approval."
            : "Your vote is recorded."
          : (b?.error ?? "That did not work."),
      );
      if (res.ok) {
        setOpen(null);
        await load();
      }
    } catch {
      setNote("Could not reach the server.");
    }
    setBusy(null);
  }

  if (loading) {
    return (
      <div>
        <PageHeader title="Couples Awards" description="Honours given at the conference." />
        <div className="flex items-center justify-center py-16 text-navy-500">
          <Loader2 className="size-5 animate-spin" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <PageHeader title="Couples Awards" description="Honours given at the conference." />
        <Card className="flex items-start gap-3 border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </Card>
      </div>
    );
  }

  if (!s) return null;

  if (s.phase === "BEFORE") {
    return (
      <div>
        <PageHeader title="Couples Awards" description="Honours given at the conference." />
        <NotYet
          icon={Trophy}
          title="Nominations open on the first day"
          body="At the conference you will be able to nominate couples for each award, and then vote for the nominees. Winners are announced at the awards evening."
          when={`Opens ${CONFERENCE.dateLabel.split("–")[0]?.trim()} ${CONFERENCE.edition}`}
        />
      </div>
    );
  }

  const phaseNote: Record<State["phase"], string> = {
    BEFORE: "",
    NOMINATING: "Nominations are open. Nominate one couple per award.",
    BETWEEN: "Nominations have closed. Voting opens shortly.",
    VOTING: "Voting is open. One vote per award.",
    CLOSED: s.resultsVisible
      ? "Voting has closed. Here is how it finished."
      : "Voting has closed. Winners are announced at the awards evening.",
  };

  return (
    <div>
      <PageHeader title="Couples Awards" description={phaseNote[s.phase]} />

      {note ? (
        <Card className="mb-4 flex items-start gap-3 border-brand-200 bg-brand-50 p-4 text-sm text-brand-800">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          {note}
        </Card>
      ) : null}

      <div className="space-y-4">
        {s.categories.map((c) => {
          const nominees = s.ballot.filter((b) => b.categoryId === c.id);
          const myVote = s.myVotes.find((v) => v.categoryId === c.id);
          const alreadyNominated = s.nominatedCategories.includes(c.id);

          return (
            <Card key={c.id} className="overflow-hidden p-0">
              <div className="flex flex-wrap items-start justify-between gap-3 p-5">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-navy-900">{c.name}</h3>
                    {c.tone === "fun" ? (
                      <Badge tone="brand">
                        <Sparkles className="size-3" /> For fun
                      </Badge>
                    ) : null}
                  </div>
                  <p className="mt-1 text-sm text-navy-600">{c.blurb}</p>
                  <p className="mt-1.5 text-xs text-navy-400">{c.eligibility}</p>
                </div>

                {s.phase === "NOMINATING" ? (
                  alreadyNominated ? (
                    <Badge tone="green">Nominated</Badge>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setOpen(open === c.id ? null : c.id)}
                    >
                      <Plus className="size-4" /> Nominate
                    </Button>
                  )
                ) : null}
                {myVote ? <Badge tone="green">You voted</Badge> : null}
              </div>

              {open === c.id && s.phase === "NOMINATING" ? (
                <form
                  className="border-t border-navy-100 bg-navy-50/40 p-5"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.currentTarget);
                    void send(
                      {
                        action: "nominate",
                        categoryId: c.id,
                        nomineeName: String(fd.get("nomineeName") ?? ""),
                        congregation: String(fd.get("congregation") ?? ""),
                        reason: String(fd.get("reason") ?? ""),
                      },
                      c.id,
                    );
                  }}
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor={`n-${c.id}`}>Couple&rsquo;s names *</Label>
                      <Input id={`n-${c.id}`} name="nomineeName" required maxLength={140}
                             placeholder="e.g. Mr &amp; Mrs Moyo" />
                    </div>
                    <div>
                      <Label htmlFor={`c-${c.id}`}>Congregation</Label>
                      <Input id={`c-${c.id}`} name="congregation" maxLength={120} />
                    </div>
                    <div className="sm:col-span-2">
                      <Label htmlFor={`r-${c.id}`}>Why them?</Label>
                      <Textarea id={`r-${c.id}`} name="reason" maxLength={600}
                                placeholder="A sentence or two the committee can read out." />
                    </div>
                  </div>
                  <Button type="submit" variant="brand" size="sm" className="mt-4" disabled={busy === c.id}>
                    {busy === c.id ? <Loader2 className="size-4 animate-spin" /> : null}
                    Submit nomination
                  </Button>
                </form>
              ) : null}

              {nominees.length > 0 ? (
                <ul className="divide-y divide-navy-100 border-t border-navy-100">
                  {nominees.map((n) => {
                    const chosen = myVote?.nominationId === n.id;
                    return (
                      <li
                        key={n.id}
                        className={cn(
                          "flex flex-wrap items-center gap-3 px-5 py-3.5",
                          chosen && "bg-green-50",
                        )}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-navy-900">{n.nomineeName}</p>
                          {n.congregation ? (
                            <p className="text-xs text-navy-400">{n.congregation}</p>
                          ) : null}
                          {n.reason ? (
                            <p className="mt-1 text-sm text-navy-600">{n.reason}</p>
                          ) : null}
                        </div>

                        {n.votes !== null ? (
                          <Badge tone="navy">
                            {n.votes} vote{n.votes === 1 ? "" : "s"}
                          </Badge>
                        ) : null}

                        {s.phase === "VOTING" && !myVote ? (
                          <Button
                            variant="brand"
                            size="sm"
                            disabled={busy === n.id}
                            onClick={() =>
                              void send(
                                { action: "vote", categoryId: c.id, nominationId: n.id },
                                n.id,
                              )
                            }
                          >
                            {busy === n.id ? <Loader2 className="size-4 animate-spin" /> : null}
                            Vote
                          </Button>
                        ) : null}
                        {chosen ? <Badge tone="green">Your vote</Badge> : null}
                      </li>
                    );
                  })}
                </ul>
              ) : s.phase !== "NOMINATING" ? (
                <p className="border-t border-navy-100 px-5 py-4 text-sm text-navy-500">
                  No nominations were approved for this award.
                </p>
              ) : null}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
