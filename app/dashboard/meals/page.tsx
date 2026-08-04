import { UtensilsCrossed, Leaf, Coffee, Soup, ChefHat } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { DEMO_COUPLE } from "@/lib/demo";

export const metadata = { title: "Meals" };

const MENU = [
  { meal: "Breakfast", icon: Coffee, time: "07:00 – 08:30", items: "Continental buffet, fresh fruit, porridge, tea & coffee" },
  { meal: "Lunch", icon: Soup, time: "12:30 – 14:00", items: "Two-course plated lunch with vegetarian option" },
  { meal: "Dinner", icon: ChefHat, time: "18:30 – 20:00", items: "Three-course dinner, traditional & international dishes" },
];

export default function MealsPage() {
  return (
    <div>
      <PageHeader
        title="Meals"
        description="Your full-board plan and daily menus. Dietary needs are catered for at every sitting."
        actions={
          <button className={buttonVariants({ variant: "outline", size: "sm" })}>Update dietary needs</button>
        }
      />

      {/* Plan + dietary */}
      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <Card className="bg-gradient-to-br from-green-600 to-green-700 p-6 text-white shadow-soft">
          <span className="inline-flex size-11 items-center justify-center rounded-xl bg-white/15">
            <UtensilsCrossed className="size-5" />
          </span>
          <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-white/80">Your plan</p>
          <p className="text-2xl font-extrabold">Full Board</p>
          <p className="mt-1 text-sm text-white/85">Breakfast, lunch &amp; dinner for all 5 days — included in your package.</p>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2">
            <Leaf className="size-5 text-green-600" />
            <h3 className="font-bold text-navy-900">Dietary preferences on file</h3>
          </div>
          <div className="mt-4 space-y-3">
            {DEMO_COUPLE.spouses.map((s) => (
              <div key={s.name} className="flex items-center justify-between rounded-xl border border-navy-100 bg-navy-50/40 px-4 py-3">
                <div>
                  <p className="text-sm font-bold text-navy-900">{s.name}</p>
                  <p className="text-xs text-navy-500">{s.role}</p>
                </div>
                <Badge tone={s.dietary === "No restrictions" ? "neutral" : "green"}>{s.dietary}</Badge>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-navy-400">
            Kitchen caters for vegetarian, halaal, and gluten-free needs. Let us know of allergies in advance.
          </p>
        </Card>
      </div>

      {/* Daily menu */}
      <h3 className="mb-3 mt-8 text-lg font-bold text-navy-900">A typical conference day</h3>
      <div className="grid gap-4 sm:grid-cols-3">
        {MENU.map((m) => (
          <Card key={m.meal} className="p-5">
            <span className="inline-flex size-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
              <m.icon className="size-5" />
            </span>
            <p className="mt-4 font-bold text-navy-900">{m.meal}</p>
            <p className="text-xs font-semibold text-brand-600">{m.time}</p>
            <p className="mt-2 text-sm text-navy-500">{m.items}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
