import {
  Mail,
  Phone,
  Church,
  MapPin,
  CalendarHeart,
  Pencil,
  UtensilsCrossed,
} from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { DEMO_COUPLE } from "@/lib/demo";
import { initials } from "@/lib/utils";

export const metadata = { title: "Couple Profile" };

export default function ProfilePage() {
  return (
    <div>
      <PageHeader
        title="Couple Profile"
        description="Manage your shared registration details and each spouse's information."
        actions={
          <button className={buttonVariants({ variant: "outline", size: "sm" })}>
            <Pencil className="size-4" /> Edit profile
          </button>
        }
      />

      {/* Couple banner */}
      <Card className="border-0 p-0">
        <div className="h-24 rounded-t-2xl bg-gradient-to-r from-navy-800 via-navy-700 to-brand-700" />
        <div className="px-6 pb-6">
          {/* Avatar tucks into the banner; status sits below the banner edge */}
          <div className="flex items-start justify-between">
            <div className="-mt-10 flex size-20 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-navy-800 text-xl font-extrabold text-white shadow-lift">
              {initials(DEMO_COUPLE.displayName)}
            </div>
            <Badge tone="green" className="mt-4">{DEMO_COUPLE.status}</Badge>
          </div>

          {/* Name block sits fully below the banner on a light background */}
          <div className="mt-4">
            <h2 className="text-2xl font-extrabold tracking-tight text-navy-900">
              {DEMO_COUPLE.displayName}
            </h2>
            <p className="mt-1 text-sm font-medium text-navy-500">
              Couple ID · {DEMO_COUPLE.coupleId}
            </p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Info icon={Mail} label="Email" value={DEMO_COUPLE.email} />
            <Info icon={Phone} label="Phone" value={DEMO_COUPLE.phone} />
            <Info icon={Church} label="Congregation" value={DEMO_COUPLE.church} />
            <Info icon={MapPin} label="City" value={DEMO_COUPLE.city} />
            <Info icon={CalendarHeart} label="Anniversary" value={fmt(DEMO_COUPLE.anniversary)} />
            <Info icon={CalendarHeart} label="Registered" value={fmt(DEMO_COUPLE.registeredOn)} />
          </div>
        </div>
      </Card>

      {/* Spouse profiles */}
      <h3 className="mb-3 mt-8 text-lg font-bold text-navy-900">Individual spouse profiles</h3>
      <div className="grid gap-4 md:grid-cols-2">
        {DEMO_COUPLE.spouses.map((s) => (
          <Card key={s.name} className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex size-12 items-center justify-center rounded-xl bg-brand-50 text-sm font-bold text-brand-700">
                  {initials(s.name)}
                </span>
                <div>
                  <p className="font-bold text-navy-900">{s.name}</p>
                  <Badge tone="navy">{s.role}</Badge>
                </div>
              </div>
              <button className={buttonVariants({ variant: "ghost", size: "icon" })} aria-label={`Edit ${s.name}`}>
                <Pencil className="size-4" />
              </button>
            </div>
            <div className="mt-5 space-y-3 border-t border-navy-100 pt-4">
              <Line icon={Mail} label="Email" value={s.email} />
              <Line icon={Phone} label="Phone" value={s.phone} />
              <Line icon={UtensilsCrossed} label="Dietary" value={s.dietary} />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function fmt(d: string) {
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function Info({ icon: Icon, label, value }: { icon: typeof Mail; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-navy-100 bg-navy-50/40 p-3.5">
      <div className="flex items-center gap-1.5 text-navy-400">
        <Icon className="size-3.5" />
        <span className="text-[11px] font-semibold uppercase tracking-wide">{label}</span>
      </div>
      <p className="mt-1 truncate text-sm font-bold text-navy-900">{value}</p>
    </div>
  );
}

function Line({ icon: Icon, label, value }: { icon: typeof Mail; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="flex items-center gap-2 text-sm text-navy-500">
        <Icon className="size-4 text-navy-400" /> {label}
      </span>
      <span className="truncate text-sm font-semibold text-navy-900">{value}</span>
    </div>
  );
}
