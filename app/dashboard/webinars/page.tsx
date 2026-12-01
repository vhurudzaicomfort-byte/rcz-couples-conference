"use client";

import { useState } from "react";
import { Video, Lock, CalendarDays, Clock3, Check, Play } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { WEBINARS, type Webinar } from "@/lib/data/content";
import { usd, cn } from "@/lib/utils";

export default function WebinarsPage() {
  const [webinars, setWebinars] = useState<Webinar[]>(WEBINARS);

  const upcoming = webinars.filter((w) => w.status !== "Replay available");
  const replays = webinars.filter((w) => w.status === "Replay available");
  const owned = webinars.filter((w) => w.purchased).length;

  /**
   * Buying is recorded against the registration, not the device — the
   * flow here mirrors registration: choose, pay, attach proof, and access
   * opens once the treasurer verifies it.
   */
  function requestAccess(id: string) {
    setWebinars((prev) =>
      prev.map((w) => (w.id === id ? { ...w, purchased: true } : w)),
    );
  }

  return (
    <div>
      <PageHeader
        title="Webinars"
        description="Live teaching sessions in the run-up to the conference, plus replays of the ones you have already joined."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm font-semibold text-navy-500">Upcoming</p>
          <p className="mt-2 text-2xl font-extrabold text-navy-900">{upcoming.length}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-semibold text-navy-500">You have access to</p>
          <p className="mt-2 text-2xl font-extrabold text-green-700">{owned}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-semibold text-navy-500">Replays</p>
          <p className="mt-2 text-2xl font-extrabold text-navy-900">{replays.length}</p>
        </Card>
      </div>

      <h2 className="mt-8 text-lg font-bold text-navy-900">Upcoming sessions</h2>
      <div className="mt-3 space-y-3">
        {upcoming.map((w) => (
          <WebinarRow key={w.id} webinar={w} onRequest={() => requestAccess(w.id)} />
        ))}
      </div>

      <h2 className="mt-8 text-lg font-bold text-navy-900">Replays</h2>
      <div className="mt-3 space-y-3">
        {replays.map((w) => (
          <WebinarRow key={w.id} webinar={w} onRequest={() => requestAccess(w.id)} />
        ))}
      </div>
    </div>
  );
}

function WebinarRow({
  webinar: w,
  onRequest,
}: {
  webinar: Webinar;
  onRequest: () => void;
}) {
  const free = w.priceUSD === 0;
  const open = w.purchased || free;

  return (
    <Card className="flex flex-wrap items-center gap-4 p-5">
      <span
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-xl",
          open ? "bg-brand-50 text-brand-600" : "bg-navy-100 text-navy-400",
        )}
      >
        {open ? <Video className="size-5" /> : <Lock className="size-5" />}
      </span>

      <div className="min-w-56 flex-1">
        <p className="font-bold text-navy-900">{w.title}</p>
        <p className="text-sm text-navy-500">{w.presenter}</p>
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-navy-500">
          <span className="flex items-center gap-1.5">
            <CalendarDays className="size-3.5" /> {w.date} · {w.time}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock3 className="size-3.5" /> {w.durationMinutes} min
          </span>
          {w.seatsLeft !== undefined && <span>{w.seatsLeft} places left</span>}
        </div>
      </div>

      <div className="text-right">
        <p className="font-extrabold text-navy-900">
          {free ? "Free" : usd(w.priceUSD)}
        </p>
        {w.purchased && (
          <p className="flex items-center justify-end gap-1 text-xs font-semibold text-green-700">
            <Check className="size-3" /> You have access
          </p>
        )}
      </div>

      <Badge
        tone={
          w.status === "Live" ? "red" : w.status === "Upcoming" ? "brand" : "neutral"
        }
      >
        {w.status}
      </Badge>

      {open ? (
        <Button variant="brand" size="sm">
          <Play className="size-4" />
          {w.status === "Replay available" ? "Watch replay" : "Join"}
        </Button>
      ) : (
        <Button variant="outline" size="sm" onClick={onRequest}>
          Buy access
        </Button>
      )}
    </Card>
  );
}
