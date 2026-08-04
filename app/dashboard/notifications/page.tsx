"use client";

import { useState } from "react";
import { Bell, CreditCard, CalendarCheck, Bus, Info, Check } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DEMO_NOTIFICATIONS } from "@/lib/demo";
import { cn } from "@/lib/utils";

const typeIcon = {
  billing: CreditCard,
  booking: CalendarCheck,
  transport: Bus,
  system: Info,
} as const;

export default function NotificationsPage() {
  const [items, setItems] = useState(DEMO_NOTIFICATIONS);
  const unread = items.filter((i) => i.unread).length;

  return (
    <div>
      <PageHeader
        title="Notifications"
        description={unread ? `You have ${unread} unread notifications.` : "You're all caught up."}
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => setItems((prev) => prev.map((i) => ({ ...i, unread: false })))}
          >
            <Check className="size-4" /> Mark all read
          </Button>
        }
      />

      <Card className="divide-y divide-navy-100 overflow-hidden p-0">
        {items.map((n) => {
          const Icon = typeIcon[n.type as keyof typeof typeIcon] ?? Bell;
          return (
            <button
              key={n.id}
              onClick={() => setItems((prev) => prev.map((i) => (i.id === n.id ? { ...i, unread: false } : i)))}
              className={cn(
                "flex w-full items-start gap-4 px-5 py-4 text-left transition-colors hover:bg-navy-50/50",
                n.unread && "bg-brand-50/40",
              )}
            >
              <span className="mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
                <Icon className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-navy-900">{n.title}</p>
                  {n.unread && <span className="size-2 rounded-full bg-orange-500" />}
                </div>
                <p className="mt-0.5 text-sm text-navy-500">{n.body}</p>
                <p className="mt-1 text-[11px] font-medium text-navy-400">{n.time}</p>
              </div>
            </button>
          );
        })}
      </Card>
    </div>
  );
}
