"use client";

import { useState } from "react";
import { PlayCircle, Lock, Headphones, Clock3, Search } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MEDIA, hasAccess, ENTITLEMENT_LABEL } from "@/lib/data/content";
import { DEMO_COUPLE } from "@/lib/demo";
import { cn } from "@/lib/utils";

export default function MediaPage() {
  const [query, setQuery] = useState("");
  const status = DEMO_COUPLE.status;

  const items = MEDIA.filter((m) => {
    const q = query.trim().toLowerCase();
    return !q || [m.title, m.speaker, m.session].join(" ").toLowerCase().includes(q);
  });

  const available = MEDIA.filter((m) => hasAccess(m.entitlement, status)).length;

  return (
    <div>
      <PageHeader
        title="Media centre"
        description="Recordings from every plenary and prayer session. Each one has an audio-only version for when data is tight."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm font-semibold text-navy-500">Recordings</p>
          <p className="mt-2 text-2xl font-extrabold text-navy-900">{MEDIA.length}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-semibold text-navy-500">Available to you</p>
          <p className="mt-2 text-2xl font-extrabold text-green-700">{available}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-semibold text-navy-500">Total runtime</p>
          <p className="mt-2 text-2xl font-extrabold text-navy-900">
            {Math.round(MEDIA.reduce((s, m) => s + m.durationMinutes, 0) / 60)}h
          </p>
        </Card>
      </div>

      <div className="relative mt-6 max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-navy-400" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title, speaker or session"
          className="pl-10"
          aria-label="Search recordings"
        />
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((m) => {
          const unlocked = hasAccess(m.entitlement, status);
          return (
            <Card key={m.id} className="flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <span
                  className={cn(
                    "flex size-11 items-center justify-center rounded-xl",
                    unlocked ? "bg-brand-50 text-brand-600" : "bg-navy-100 text-navy-400",
                  )}
                >
                  {unlocked ? <PlayCircle className="size-5" /> : <Lock className="size-5" />}
                </span>
                <Badge tone={unlocked ? "green" : "neutral"}>
                  {ENTITLEMENT_LABEL[m.entitlement]}
                </Badge>
              </div>

              <h3 className="mt-4 font-bold text-navy-900">{m.title}</h3>
              <p className="text-sm text-navy-500">{m.speaker}</p>
              <p className="mt-1 flex-1 text-xs text-navy-400">{m.session}</p>

              <div className="mt-3 flex items-center gap-4 text-xs text-navy-500">
                <span className="flex items-center gap-1.5">
                  <Clock3 className="size-3.5" />
                  {m.durationMinutes} min
                </span>
                <span>{m.kind}</span>
              </div>

              <div className="mt-4 flex gap-2">
                <Button variant={unlocked ? "brand" : "outline"} size="sm" className="flex-1" disabled={!unlocked}>
                  {unlocked ? "Play" : "Locked"}
                </Button>
                {unlocked && m.audioOnlyMb && (
                  <Button variant="outline" size="sm" title={`Audio only · ${m.audioOnlyMb} MB`}>
                    <Headphones className="size-4" />
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <p className="mt-6 text-xs text-navy-400">
        Recordings unlock once your registration is confirmed. If something is
        locked that you expect to have, check your payment status first.
      </p>
    </div>
  );
}
