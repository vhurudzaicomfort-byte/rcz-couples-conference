"use client";

import { useState } from "react";
import { Download, Lock, FileText, Search } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DOWNLOADS, hasAccess, ENTITLEMENT_LABEL } from "@/lib/data/content";
import { DEMO_COUPLE } from "@/lib/demo";
import { cn } from "@/lib/utils";

const CATEGORIES = ["All", "Programme", "Workbook", "Travel", "Music"] as const;

export default function DownloadsPage() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [query, setQuery] = useState("");
  const status = DEMO_COUPLE.status;

  const items = DOWNLOADS.filter((d) => {
    const q = query.trim().toLowerCase();
    return (
      (category === "All" || d.category === category) &&
      (!q || [d.title, d.description].join(" ").toLowerCase().includes(q))
    );
  });

  return (
    <div>
      <PageHeader
        title="Downloads"
        description="Programme, workbooks and travel information. File sizes are shown so you can plan around your data."
      />

      <Card className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors",
                  category === c ? "bg-brand-500 text-white" : "bg-navy-50 text-navy-600 hover:bg-navy-100",
                )}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="relative lg:ml-auto lg:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-navy-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search downloads"
              className="pl-10"
              aria-label="Search downloads"
            />
          </div>
        </div>
      </Card>

      <div className="mt-4 space-y-3">
        {items.map((d) => {
          const unlocked = hasAccess(d.entitlement, status);
          return (
            <Card key={d.id} className="flex flex-wrap items-center gap-4 p-5">
              <span
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-xl",
                  unlocked ? "bg-brand-50 text-brand-600" : "bg-navy-100 text-navy-400",
                )}
              >
                {unlocked ? <FileText className="size-5" /> : <Lock className="size-5" />}
              </span>

              <div className="min-w-48 flex-1">
                <p className="font-bold text-navy-900">{d.title}</p>
                <p className="text-sm text-navy-500">{d.description}</p>
              </div>

              <div className="text-xs text-navy-500">
                {d.format} · {d.sizeMb} MB
              </div>

              <Badge tone={unlocked ? "green" : "neutral"}>
                {ENTITLEMENT_LABEL[d.entitlement]}
              </Badge>

              <Button variant={unlocked ? "brand" : "outline"} size="sm" disabled={!unlocked}>
                <Download className="size-4" />
                {unlocked ? "Download" : "Locked"}
              </Button>
            </Card>
          );
        })}
        {items.length === 0 && (
          <Card className="p-8 text-center text-sm text-navy-500">
            Nothing matches that search.
          </Card>
        )}
      </div>
    </div>
  );
}
