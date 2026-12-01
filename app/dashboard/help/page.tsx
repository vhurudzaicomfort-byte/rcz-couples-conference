"use client";

import { useMemo, useState } from "react";
import { LifeBuoy, Search, ChevronDown, MessageCircle, Phone } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { HELP_ARTICLES } from "@/lib/data/content";
import { CONTACTS, TREASURER_COUPLE, SECRETARY_COUPLE } from "@/lib/conference";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  "All",
  "Registration",
  "Payment",
  "Travel",
  "On the day",
  "Account",
] as const;

export default function HelpPage() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(HELP_ARTICLES[0]?.id ?? null);

  const articles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HELP_ARTICLES.filter(
      (a) =>
        (category === "All" || a.category === category) &&
        (!q || [a.question, a.answer].join(" ").toLowerCase().includes(q)),
    );
  }, [category, query]);

  const everyone = [...CONTACTS, ...TREASURER_COUPLE, ...SECRETARY_COUPLE];

  return (
    <div>
      <PageHeader
        title="Help centre"
        description="Answers to the questions couples ask most — and the people to call when the answer isn't here."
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
                  category === c
                    ? "bg-brand-500 text-white"
                    : "bg-navy-50 text-navy-600 hover:bg-navy-100",
                )}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="relative lg:ml-auto lg:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-navy-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search help"
              className="pl-10"
              aria-label="Search help articles"
            />
          </div>
        </div>
      </Card>

      <Card className="mt-4 p-0">
        {articles.length === 0 ? (
          <p className="p-8 text-center text-sm text-navy-500">
            No article matches that search — try the contacts below.
          </p>
        ) : (
          <ul className="divide-y divide-navy-50">
            {articles.map((a) => {
              const expanded = open === a.id;
              return (
                <li key={a.id}>
                  <button
                    onClick={() => setOpen(expanded ? null : a.id)}
                    aria-expanded={expanded}
                    className="flex w-full items-center justify-between gap-4 p-5 text-left"
                  >
                    <span>
                      <span className="block font-semibold text-navy-900">
                        {a.question}
                      </span>
                      <span className="mt-0.5 block text-xs font-semibold uppercase tracking-wider text-brand-600">
                        {a.category}
                      </span>
                    </span>
                    <ChevronDown
                      className={cn(
                        "size-4 shrink-0 text-navy-400 transition-transform",
                        expanded && "rotate-180",
                      )}
                    />
                  </button>
                  {expanded && (
                    <p className="px-5 pb-5 text-sm leading-relaxed text-navy-600">
                      {a.answer}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Card className="mt-6 p-5">
        <div className="flex items-center gap-2">
          <LifeBuoy className="size-4 text-brand-600" />
          <h2 className="font-bold text-navy-900">Still need help?</h2>
        </div>
        <p className="mt-1 text-sm text-navy-500">
          Tap to call or message on WhatsApp.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {everyone.map((c) => (
            <div
              key={`${c.name}-${c.tel ?? "pending"}`}
              className="rounded-2xl border border-navy-100 p-4"
            >
              <p className="font-semibold text-navy-900">{c.name}</p>
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                {c.role}
              </p>
              {c.tel && c.display ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  <a
                    href={`tel:${c.tel}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-navy-50 px-2 py-1 text-sm font-semibold text-navy-700 hover:bg-navy-100"
                  >
                    <Phone className="size-3.5" />
                    {c.display}
                  </a>
                  {c.wa && (
                    <a
                      href={`https://wa.me/${c.wa}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-green-50 px-2 py-1 text-sm font-semibold text-green-700 hover:bg-green-100"
                    >
                      <MessageCircle className="size-3.5" />
                      WhatsApp
                    </a>
                  )}
                </div>
              ) : (
                <p className="mt-2 text-xs text-navy-500">
                  Contact number to be confirmed
                </p>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
