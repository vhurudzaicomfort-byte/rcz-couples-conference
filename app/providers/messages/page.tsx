"use client";

import { useState } from "react";
import { Send, Paperclip } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { PROVIDER_MESSAGES, type ProviderMessage } from "@/lib/data/providers";
import { initials, cn } from "@/lib/utils";

export default function ProviderMessagesPage() {
  const [messages, setMessages] = useState<ProviderMessage[]>(PROVIDER_MESSAGES);
  const [draft, setDraft] = useState("");

  function send() {
    const body = draft.trim();
    if (!body) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `MSG-${prev.length + 1}`,
        from: "Clevers Lakeside Resort",
        role: "Accommodation partner",
        sentAt: "Just now",
        body,
        fromProvider: true,
      },
    ]);
    setDraft("");
  }

  return (
    <div>
      <PageHeader
        title="Messages"
        description="Your conversation with the conference office. Everything here is recorded against your provider account."
      />

      <Card className="p-0">
        <div className="border-b border-navy-100 p-5">
          <h2 className="font-bold text-navy-900">Conference office</h2>
          <p className="mt-0.5 text-sm text-navy-500">
            Administration, accommodation and treasury
          </p>
        </div>

        <ul className="space-y-5 p-5">
          {messages.map((m) => (
            <li
              key={m.id}
              className={cn("flex gap-3", m.fromProvider && "flex-row-reverse")}
            >
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                  m.fromProvider
                    ? "bg-brand-50 text-brand-700"
                    : "bg-navy-100 text-navy-700",
                )}
              >
                {initials(m.from)}
              </span>
              <div className={cn("max-w-xl", m.fromProvider && "text-right")}>
                <p className="text-xs text-navy-500">
                  <span className="font-semibold text-navy-700">{m.from}</span>
                  {" · "}
                  {m.role}
                  {" · "}
                  {m.sentAt}
                </p>
                <div
                  className={cn(
                    "mt-1.5 inline-block rounded-2xl px-4 py-3 text-sm leading-relaxed",
                    m.fromProvider
                      ? "bg-brand-500 text-white"
                      : "bg-navy-50 text-navy-800",
                  )}
                >
                  {m.body}
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="border-t border-navy-100 p-5">
          <Textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={3}
            placeholder="Write a reply…"
            aria-label="Message"
          />
          <div className="mt-3 flex items-center justify-between">
            <Button variant="ghost" size="sm">
              <Paperclip className="size-4" /> Attach
            </Button>
            <Button variant="brand" size="sm" onClick={send} disabled={!draft.trim()}>
              <Send className="size-4" /> Send
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
