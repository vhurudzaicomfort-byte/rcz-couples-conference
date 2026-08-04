import { CheckCircle2, Clock, Plus, BedDouble, Bus } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { DEMO_BOOKINGS } from "@/lib/demo";
import { CONFERENCE } from "@/lib/conference";

export const metadata = { title: "Bookings" };

export default function BookingsPage() {
  return (
    <div>
      <PageHeader
        title="Bookings"
        description="Your accommodation, meals, transport and workshop reservations in one place."
        actions={
          <button className={buttonVariants({ variant: "brand", size: "sm" })}>
            <Plus className="size-4" /> Add a booking
          </button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        {DEMO_BOOKINGS.map((b) => (
          <Card key={b.id} className="flex items-start gap-4 p-5">
            <span className="inline-flex size-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Icon name={b.icon} size={22} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wide text-navy-400">{b.type}</p>
                <Badge tone={b.status === "Confirmed" ? "green" : "orange"}>
                  {b.status === "Confirmed" ? <CheckCircle2 className="size-3" /> : <Clock className="size-3" />}
                  {b.status}
                </Badge>
              </div>
              <p className="mt-1 font-bold text-navy-900">{b.title}</p>
              <p className="text-sm text-navy-500">{b.detail}</p>
              <p className="mt-2 font-mono text-[11px] text-navy-400">Ref · {b.id}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Accommodation detail */}
      <h3 className="mb-3 mt-8 text-lg font-bold text-navy-900">Accommodation detail</h3>
      <Card className="overflow-hidden p-0">
        <div className="grid md:grid-cols-[1.2fr_1fr]">
          <div className="p-6">
            <div className="flex items-center gap-3">
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-green-50 text-green-600">
                <BedDouble className="size-5" />
              </span>
              <div>
                <p className="font-bold text-navy-900">Great Zimbabwe Lodge — Twin Suite</p>
                <p className="text-sm text-navy-500">5 nights · Check-in 1 July, check-out 6 July</p>
              </div>
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
              <Detail k="Room type" v="En-suite Twin" />
              <Detail k="Occupancy" v="2 adults" />
              <Detail k="Board" v="Full board" />
              <Detail k="Distance to venue" v="4 min drive" />
            </dl>
            <div className="mt-6 flex gap-2">
              <button className={buttonVariants({ variant: "outline", size: "sm" })}>Request upgrade</button>
              <button className={buttonVariants({ variant: "ghost", size: "sm" })}>Special requests</button>
            </div>
          </div>
          <div className="relative min-h-[220px] bg-navy-800">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=70"
              alt="Lodge suite interior"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </Card>

      {/* Transport upsell */}
      <Card className="mt-4 flex flex-col items-start justify-between gap-4 border-orange-200 bg-orange-50/40 p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-11 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
            <Bus className="size-5" />
          </span>
          <div>
            <p className="font-bold text-navy-900">Coach transfer from Harare is pending</p>
            <p className="text-sm text-navy-500">Confirm seats before {CONFERENCE.registrationCloses} to guarantee your booking.</p>
          </div>
        </div>
        <button className={buttonVariants({ variant: "brand", size: "sm" })}>Confirm transfer</button>
      </Card>
    </div>
  );
}

function Detail({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold uppercase tracking-wide text-navy-400">{k}</dt>
      <dd className="mt-0.5 font-bold text-navy-900">{v}</dd>
    </div>
  );
}
