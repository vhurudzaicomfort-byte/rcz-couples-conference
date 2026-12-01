"use client";

import { useMemo, useState } from "react";
import { BedDouble, Download, Home, Wrench, Search } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  ROOMS,
  occupancyByVenue,
  SELF_ARRANGED,
  registrationById,
  type Room,
} from "@/lib/data/operations";
import { cn } from "@/lib/utils";

export default function AdminAccommodationPage() {
  const venues = occupancyByVenue();
  const [venue, setVenue] = useState<string>(venues[0]?.venue ?? "");
  const [query, setQuery] = useState("");

  const rooms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ROOMS.filter((r) => r.venue === venue).filter((r) => {
      if (!q) return true;
      const occupant = r.occupiedBy
        ? registrationById(r.occupiedBy)?.name ?? ""
        : "";
      return [r.number, r.type, occupant].join(" ").toLowerCase().includes(q);
    });
  }, [venue, query]);

  const totalRooms = ROOMS.length;
  const totalOccupied = ROOMS.filter((r) => r.occupiedBy).length;

  return (
    <div>
      <PageHeader
        title="Accommodation"
        description="Room inventory across every partner venue, with occupancy, housekeeping state and rooming lists ready to hand to providers."
        actions={
          <Button variant="outline" size="sm">
            <Download className="size-4" /> Export rooming list
          </Button>
        }
      />

      {/* Venue summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {venues.map((v) => (
          <Card key={v.venue} className="p-5">
            <p className="text-sm font-bold text-navy-900">{v.venue}</p>
            <p className="mt-3 text-2xl font-extrabold text-navy-900">
              {v.occupied}
              <span className="text-base font-semibold text-navy-400">
                {" "}
                / {v.total}
              </span>
            </p>
            <Progress value={v.rate} className="mt-2" />
            <div className="mt-2 flex justify-between text-xs text-navy-500">
              <span>{v.available} available</span>
              {v.outOfService > 0 && (
                <span className="text-orange-600">
                  {v.outOfService} out of service
                </span>
              )}
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm font-semibold text-navy-500">Rooms occupied</p>
          <p className="mt-2 text-2xl font-extrabold text-navy-900">
            {totalOccupied} / {totalRooms}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-semibold text-navy-500">
            Self-arranged lodging
          </p>
          <p className="mt-2 text-2xl font-extrabold text-navy-900">
            {SELF_ARRANGED.length}
          </p>
          <p className="mt-0.5 text-sm text-navy-400">
            Couples needing no room
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-semibold text-navy-500">Out of service</p>
          <p className="mt-2 text-2xl font-extrabold text-orange-600">
            {ROOMS.filter((r) => r.housekeeping === "Maintenance").length}
          </p>
          <p className="mt-0.5 text-sm text-navy-400">Under maintenance</p>
        </Card>
      </div>

      {/* Room board */}
      <Card className="mt-6 p-0">
        <div className="flex flex-col gap-3 border-b border-navy-100 p-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap gap-2">
            {venues.map((v) => (
              <button
                key={v.venue}
                onClick={() => setVenue(v.venue)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors",
                  venue === v.venue
                    ? "bg-brand-500 text-white"
                    : "bg-navy-50 text-navy-600 hover:bg-navy-100",
                )}
              >
                {v.venue}
              </button>
            ))}
          </div>
          <div className="relative lg:ml-auto lg:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-navy-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Room number, type or couple"
              className="pl-10"
              aria-label="Search rooms"
            />
          </div>
        </div>

        <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {rooms.map((r) => (
            <RoomTile key={r.id} room={r} />
          ))}
          {rooms.length === 0 && (
            <p className="col-span-full p-8 text-center text-sm text-navy-500">
              No rooms match that search.
            </p>
          )}
        </div>
      </Card>

      {/* Self-arranged */}
      {SELF_ARRANGED.length > 0 && (
        <Card className="mt-6 p-5">
          <div className="flex items-center gap-2">
            <Home className="size-4 text-brand-600" />
            <h2 className="font-bold text-navy-900">
              Arranging their own accommodation
            </h2>
          </div>
          <p className="mt-1 text-sm text-navy-500">
            No room is held for these couples — they pay the camping fee only.
          </p>
          <ul className="mt-4 divide-y divide-navy-50">
            {SELF_ARRANGED.map((r) => (
              <li
                key={r.coupleId}
                className="flex items-center justify-between py-2.5"
              >
                <div>
                  <p className="font-semibold text-navy-800">{r.name}</p>
                  <p className="font-mono text-xs text-navy-500">
                    {r.coupleId}
                  </p>
                </div>
                <span className="text-sm text-navy-500">{r.congregation}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

function RoomTile({ room }: { room: Room }) {
  const occupant = room.occupiedBy ? registrationById(room.occupiedBy) : undefined;
  const maintenance = room.housekeeping === "Maintenance";

  return (
    <div
      className={cn(
        "rounded-2xl border p-4 transition-colors",
        maintenance
          ? "border-orange-200 bg-orange-50/60"
          : occupant
            ? "border-green-200 bg-green-50/50"
            : "border-navy-100 bg-white",
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <BedDouble
            className={cn(
              "size-4",
              maintenance
                ? "text-orange-600"
                : occupant
                  ? "text-green-600"
                  : "text-navy-400",
            )}
          />
          <span className="font-bold text-navy-900">Room {room.number}</span>
        </div>
        <span className="text-xs font-semibold text-navy-400">{room.type}</span>
      </div>

      {maintenance ? (
        <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-orange-700">
          <Wrench className="size-3.5" /> Out of service
        </p>
      ) : occupant ? (
        <div className="mt-3">
          <p className="truncate text-sm font-semibold text-navy-800">
            {occupant.name}
          </p>
          <p className="font-mono text-xs text-navy-500">{occupant.coupleId}</p>
        </div>
      ) : (
        <p className="mt-3 text-sm text-navy-400">Available</p>
      )}

      <div className="mt-3 border-t border-navy-100/70 pt-2">
        <Badge
          tone={
            room.housekeeping === "Ready"
              ? "green"
              : room.housekeeping === "Servicing"
                ? "brand"
                : "orange"
          }
        >
          {room.housekeeping}
        </Badge>
      </div>
    </div>
  );
}
