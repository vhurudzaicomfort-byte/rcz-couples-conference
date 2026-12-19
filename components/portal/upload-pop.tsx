"use client";

import { useRef, useState } from "react";
import { Upload, AlertCircle, CheckCircle2, Paperclip } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { usd } from "@/lib/utils";

/**
 * Sending the treasurer proof of a payment made after registration.
 *
 * The payments page has always told couples to "upload your proof of
 * payment"; until now there was nowhere to do it. Proof could only be
 * attached while registering, which left two people stranded: whoever paid
 * the deposit and came back with the balance, and whoever had a slip
 * rejected and needed to send a better photograph of it.
 *
 * The amount defaults to the outstanding balance because that is what most
 * people are paying, but it stays editable — part payments are normal here.
 */
export function UploadPop({
  outstandingUSD,
  onUploaded,
}: {
  outstandingUSD: number;
  onUploaded: () => void;
}) {
  const [method, setMethod] = useState("BANK_TRANSFER");
  const [amount, setAmount] = useState(String(outstandingUSD.toFixed(2)));
  const [reference, setReference] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!file) {
      setError("Attach a photograph or PDF of your proof of payment.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("That file is larger than 5 MB. A photograph taken on a phone is usually fine.");
      return;
    }

    setBusy(true);
    const body = new FormData();
    body.set("method", method);
    body.set("amountUSD", amount);
    body.set("reference", reference);
    body.set("pop", file);

    try {
      const res = await fetch("/api/portal/payments", { method: "POST", body });
      const b = await res.json().catch(() => null);
      if (!res.ok) {
        setError(b?.error ?? "We could not save that upload.");
      } else {
        setDone(true);
        onUploaded();
      }
    } catch {
      setError("We could not reach the server. Check your connection and try again.");
    }
    setBusy(false);
  }

  if (done) {
    return (
      <Card className="mt-4 flex items-start gap-3 border-green-200 bg-green-50 p-5 dark:border-green-500/30 dark:bg-green-500/10">
        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-green-600" aria-hidden />
        <div>
          <p className="font-bold text-navy-900">Proof of payment received</p>
          <p className="mt-1 text-sm text-navy-600">
            The treasurer will verify it against your payment. Your balance
            updates here once they have.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="mt-4 p-5">
      <form onSubmit={submit}>
        <div className="flex items-start gap-3">
          <span className="mt-0.5 rounded-xl bg-brand-50 p-2.5 text-brand-600 dark:bg-brand-500/15">
            <Upload className="size-5" aria-hidden />
          </span>
          <div>
            <h2 className="font-bold text-navy-900">Send proof of payment</h2>
            <p className="mt-1 text-sm text-navy-500">
              Paid since you registered, or asked to send a clearer slip? Upload
              it here. {usd(outstandingUSD)} is outstanding.
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-medium text-navy-700">
            How you paid
            <Select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="mt-1.5"
            >
              <option value="BANK_TRANSFER">Bank transfer</option>
              <option value="ECOCASH">EcoCash</option>
            </Select>
          </label>

          <label className="text-sm font-medium text-navy-700">
            Amount paid (USD)
            <Input
              type="number"
              min="1"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              className="mt-1.5"
            />
          </label>
        </div>

        <label className="mt-3 block text-sm font-medium text-navy-700">
          Reference on the slip <span className="font-normal text-navy-400">(optional)</span>
          <Input
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="e.g. the transaction number"
            className="mt-1.5"
          />
        </label>

        <div className="mt-3">
          <span className="block text-sm font-medium text-navy-700">
            Proof of payment
          </span>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="sr-only"
            id="pop-file"
          />
          <div className="mt-1.5 flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => fileRef.current?.click()}
            >
              <Paperclip className="size-4" aria-hidden />
              {file ? "Choose a different file" : "Choose a file"}
            </Button>
            <span className="min-w-0 flex-1 truncate text-sm text-navy-500">
              {file ? file.name : "A photograph of the slip is fine. PNG, JPEG or PDF, up to 5 MB."}
            </span>
          </div>
        </div>

        {error ? (
          <p className="mt-4 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/15 dark:text-red-300">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>{error}</span>
          </p>
        ) : null}

        <Button type="submit" variant="brand" size="lg" disabled={busy} className="mt-5 w-full sm:w-auto">
          {busy ? "Sending…" : "Send to the treasurer"}
        </Button>
      </form>
    </Card>
  );
}
