"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send, Check, Loader2, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { ENQUIRY_TOPICS, FAQS, ENQUIRY_EMAIL } from "@/lib/conference";

/**
 * Quick enquiry widget.
 *
 * Deliberately NOT an AI assistant, and it never pretends to be one. It
 * answers from the published FAQ when a question matches one, and otherwise
 * takes a message and opens a real ticket that a person replies to. A
 * confident wrong answer about somebody's $200 payment would cost more
 * trust than the widget could ever earn.
 */

type Stage = "menu" | "answer" | "form" | "sent";

/** Scores a question against the FAQ by shared significant words. */
function bestFaqMatch(question: string) {
  const stop = new Set([
    "the", "and", "for", "are", "can", "you", "your", "our", "with", "what",
    "when", "where", "how", "does", "did", "will", "has", "have", "this",
    "that", "there", "from", "about", "into", "please", "need", "want",
    "a", "i", "is", "it", "to", "of", "my", "we", "do",
  ]);
  const words = question
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stop.has(w));

  if (words.length === 0) return null;

  let best: { faq: (typeof FAQS)[number]; score: number } | null = null;
  for (const faq of FAQS) {
    const hay = `${faq.q} ${faq.a}`.toLowerCase();
    const score = words.reduce((n, w) => (hay.includes(w) ? n + 1 : n), 0);
    if (!best || score > best.score) best = { faq, score };
  }

  // Needs a real overlap, not one incidental word, before we claim an answer.
  const needed = Math.max(2, Math.ceil(words.length * 0.4));
  return best && best.score >= needed ? best.faq : null;
}

export function EnquiryWidget({ source = "landing" }: { source?: "landing" | "portal" }) {
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState<Stage>("menu");
  const [question, setQuestion] = useState("");
  const [matched, setMatched] = useState<(typeof FAQS)[number] | null>(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ref, setRef] = useState<string | null>(null);

  const panelRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLTextAreaElement>(null);

  // Escape closes it, and focus goes to the first field on open — a panel
  // that traps a keyboard user is worse than no panel.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    firstFieldRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open, stage]);

  function ask() {
    const faq = bestFaqMatch(question);
    if (faq) {
      setMatched(faq);
      setStage("answer");
    } else {
      setStage("form");
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError(null);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: String(data.get("name") ?? ""),
          email: String(data.get("email") ?? ""),
          phone: String(data.get("phone") ?? ""),
          topic: String(data.get("topic") ?? "general"),
          message: question.trim() || String(data.get("message") ?? ""),
          source,
        }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        setError(body?.error ?? "We could not send that. Please try again.");
        setBusy(false);
        return;
      }
      setRef(body.ref);
      setStage("sent");
      setBusy(false);
    } catch {
      setError("We could not reach the server. Please check your connection.");
      setBusy(false);
    }
  }

  function reset() {
    setStage("menu");
    setQuestion("");
    setMatched(null);
    setError(null);
    setRef(null);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Close the enquiry panel" : "Ask the conference team a question"}
        className={cn(
          "fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full bg-brand-600 px-4 py-3 text-sm font-bold text-white shadow-lift transition-all hover:bg-brand-700 motion-safe:hover:-translate-y-0.5",
          open && "scale-0 opacity-0",
        )}
      >
        <MessageCircle className="size-5" aria-hidden />
        <span className="hidden sm:inline">Ask us</span>
      </button>

      {open ? (
        <div
          ref={panelRef}
          role="dialog"
          aria-label="Ask the conference team"
          className="fixed bottom-5 right-5 z-50 flex max-h-[min(34rem,calc(100dvh-2.5rem))] w-[min(23rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-3xl border border-navy-100 bg-white shadow-lift dark:border-navy-200"
        >
          <div className="theme-fixed flex shrink-0 items-center justify-between gap-3 bg-navy-950 px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              {stage !== "menu" && stage !== "sent" ? (
                <button
                  type="button"
                  onClick={reset}
                  aria-label="Back"
                  className="rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white"
                >
                  <ArrowLeft className="size-4" />
                </button>
              ) : null}
              <div>
                <p className="text-sm font-bold text-white">Ask the team</p>
                <p className="text-[11px] text-navy-300">
                  Replies go to your email
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
            {stage === "menu" ? (
              <>
                <p className="text-sm text-navy-600">
                  What would you like to know? We check the common questions
                  first and pass anything else to a person.
                </p>

                <div className="mt-3 flex flex-col gap-2">
                  {FAQS.slice(0, 3).map((f) => (
                    <button
                      key={f.q}
                      type="button"
                      onClick={() => {
                        setMatched(f);
                        setQuestion(f.q);
                        setStage("answer");
                      }}
                      className="rounded-xl border border-navy-100 bg-navy-50/60 px-3 py-2.5 text-left text-[13px] font-semibold text-navy-800 transition-colors hover:border-brand-300 hover:bg-brand-50"
                    >
                      {f.q}
                    </button>
                  ))}
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="enquiry-question"
                    className="text-xs font-bold uppercase tracking-wider text-navy-400"
                  >
                    Or type your question
                  </label>
                  <textarea
                    id="enquiry-question"
                    ref={firstFieldRef}
                    rows={3}
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="e.g. Can we pay the balance in June?"
                    className="mt-1.5 w-full resize-none rounded-xl border border-navy-200 bg-white px-3 py-2 text-sm text-navy-900 placeholder:text-navy-400 focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                  />
                  <button
                    type="button"
                    onClick={ask}
                    disabled={question.trim().length < 5}
                    className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-700 disabled:opacity-40"
                  >
                    Continue <Send className="size-4" />
                  </button>
                </div>
              </>
            ) : null}

            {stage === "answer" && matched ? (
              <>
                <p className="text-sm font-bold text-navy-900">{matched.q}</p>
                <p className="mt-2 text-sm leading-relaxed text-navy-600">
                  {matched.a}
                </p>
                <div className="mt-5 rounded-xl border border-navy-100 bg-navy-50/60 p-3">
                  <p className="text-[13px] text-navy-600">
                    Does that answer it?
                  </p>
                  <div className="mt-2.5 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      className="flex-1 rounded-lg border border-navy-200 bg-white px-3 py-2 text-[13px] font-bold text-navy-700 hover:bg-navy-50"
                    >
                      Yes, thanks
                    </button>
                    <button
                      type="button"
                      onClick={() => setStage("form")}
                      className="flex-1 rounded-lg bg-brand-600 px-3 py-2 text-[13px] font-bold text-white hover:bg-brand-700"
                    >
                      Ask a person
                    </button>
                  </div>
                </div>
              </>
            ) : null}

            {stage === "form" ? (
              <form onSubmit={submit} className="space-y-3" noValidate>
                {error ? (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-800"
                  >
                    {error}
                  </p>
                ) : null}

                <p className="text-[13px] text-navy-600">
                  Leave your details and the team will reply by email.
                </p>

                {question.trim() ? (
                  <p className="rounded-xl border border-navy-100 bg-navy-50/60 px-3 py-2 text-[13px] italic text-navy-600">
                    “{question.trim()}”
                  </p>
                ) : (
                  <textarea
                    name="message"
                    rows={3}
                    required
                    placeholder="Your question"
                    className="w-full resize-none rounded-xl border border-navy-200 px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                  />
                )}

                <select
                  name="topic"
                  defaultValue="general"
                  aria-label="Topic"
                  className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm text-navy-900 focus:border-brand-400 focus:outline-none"
                >
                  {ENQUIRY_TOPICS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>

                <input
                  name="name"
                  required
                  autoComplete="name"
                  placeholder="Your name"
                  className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                />
                <input
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="Your email"
                  className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                />
                <input
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="Phone (optional)"
                  className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                />

                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-50"
                >
                  {busy ? (
                    <>
                      Sending <Loader2 className="size-4 animate-spin" />
                    </>
                  ) : (
                    <>
                      Send <Send className="size-4" />
                    </>
                  )}
                </button>
              </form>
            ) : null}

            {stage === "sent" ? (
              <div className="py-4 text-center">
                <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                  <Check className="size-6" />
                </span>
                <p className="mt-3 text-sm font-bold text-navy-900">
                  Message sent
                </p>
                <p className="mt-1 text-[13px] text-navy-600">
                  Your reference is{" "}
                  <strong className="text-navy-900">{ref}</strong>. We have
                  emailed you a copy and the team will reply to that address.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    reset();
                    setOpen(false);
                  }}
                  className="mt-4 rounded-xl border border-navy-200 px-4 py-2 text-[13px] font-bold text-navy-700 hover:bg-navy-50"
                >
                  Close
                </button>
              </div>
            ) : null}
          </div>

          <p className="shrink-0 border-t border-navy-100 px-4 py-2.5 text-center text-[11px] text-navy-400">
            Or email{" "}
            <a
              href={`mailto:${ENQUIRY_EMAIL}`}
              className="font-semibold text-brand-600 hover:text-brand-700"
            >
              {ENQUIRY_EMAIL}
            </a>
          </p>
        </div>
      ) : null}
    </>
  );
}
