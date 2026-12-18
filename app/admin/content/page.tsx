"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, AlertCircle, Check, RotateCcw, FileText } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Label } from "@/components/ui/input";

/**
 * Website wording.
 *
 * Written for a committee member on a Sunday afternoon, not an editor.
 * Every field says what it does in their terms, shows what is currently
 * live, and can be put back the way it was. Nothing here can break a
 * layout, because nothing here controls one.
 */

type Field = {
  key: string;
  label: string;
  help: string;
  group: string;
  kind: "line" | "paragraph";
  fallback: string;
  max: number;
  value: string;
  isDefault: boolean;
};

export default function ContentPage() {
  const [fields, setFields] = useState<Field[]>([]);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function load() {
    try {
      const res = await fetch("/api/admin/content");
      const b = await res.json().catch(() => null);
      if (!res.ok) setError(b?.error ?? "Could not load the wording.");
      else {
        setFields(b.fields ?? []);
        setDraft(
          Object.fromEntries((b.fields ?? []).map((f: Field) => [f.key, f.value])),
        );
        setError(null);
      }
    } catch {
      setError("Could not reach the server.");
    }
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  const groups = useMemo(
    () => [...new Set(fields.map((f) => f.group))],
    [fields],
  );

  const changed = fields.filter((f) => (draft[f.key] ?? "") !== f.value);

  async function save() {
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entries: changed.map((f) => ({ key: f.key, value: draft[f.key] ?? "" })),
        }),
      });
      if (!res.ok) {
        const b = await res.json().catch(() => null);
        setError(b?.error ?? "Could not save.");
      } else {
        setSaved(true);
        await load();
      }
    } catch {
      setError("Could not reach the server.");
    }
    setSaving(false);
  }

  return (
    <div className="max-w-3xl pb-28">
      <PageHeader
        title="Website wording"
        description="Change the text on the public website. Changes appear within a minute. Clearing a box puts the original wording back."
      />

      {error ? (
        <Card className="mb-4 flex items-start gap-3 border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </Card>
      ) : null}

      {saved && changed.length === 0 ? (
        <Card className="mb-4 flex items-start gap-3 border-green-200 bg-green-50 p-4 text-sm text-green-800">
          <Check className="mt-0.5 size-4 shrink-0" />
          Saved. The website updates within a minute.
        </Card>
      ) : null}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-navy-500">
          <Loader2 className="size-5 animate-spin" />
        </div>
      ) : (
        <div className="space-y-5">
          {groups.map((group) => (
            <Card key={group} className="p-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-navy-400">
                {group}
              </h2>

              <div className="mt-5 space-y-6">
                {fields
                  .filter((f) => f.group === group)
                  .map((f) => {
                    const v = draft[f.key] ?? "";
                    const isChanged = v !== f.value;
                    return (
                      <div key={f.key}>
                        <div className="flex flex-wrap items-center gap-2">
                          <Label htmlFor={f.key} className="mb-0">
                            {f.label}
                          </Label>
                          {f.isDefault ? (
                            <Badge tone="neutral">original wording</Badge>
                          ) : (
                            <Badge tone="brand">edited</Badge>
                          )}
                          {isChanged ? <Badge tone="orange">unsaved</Badge> : null}
                        </div>
                        <p className="mb-2 mt-1 text-sm text-navy-500">{f.help}</p>

                        {f.kind === "paragraph" ? (
                          <Textarea
                            id={f.key}
                            value={v}
                            maxLength={f.max}
                            placeholder={f.fallback || "Leave empty to show nothing"}
                            onChange={(e) =>
                              setDraft({ ...draft, [f.key]: e.target.value })
                            }
                          />
                        ) : (
                          <Input
                            id={f.key}
                            value={v}
                            maxLength={f.max}
                            placeholder={f.fallback}
                            onChange={(e) =>
                              setDraft({ ...draft, [f.key]: e.target.value })
                            }
                          />
                        )}

                        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs text-navy-400">
                            {v.length} / {f.max}
                          </span>
                          {!f.isDefault || isChanged ? (
                            <button
                              type="button"
                              onClick={() => setDraft({ ...draft, [f.key]: "" })}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-500 hover:text-brand-700"
                            >
                              <RotateCcw className="size-3" />
                              Put the original wording back
                            </button>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </Card>
          ))}

          <Card className="flex items-start gap-3 p-5 text-sm text-navy-600">
            <FileText className="mt-0.5 size-4 shrink-0 text-navy-400" />
            <span>
              Only wording can be changed here. Dates, prices, banking details
              and the shape of each page stay in the system, so a change of
              wording can never break a page or publish a figure nobody agreed.
            </span>
          </Card>
        </div>
      )}

      {/* The save bar follows the page, because the fields are long and the
          committee should never have to hunt for the button. */}
      {changed.length > 0 ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-navy-200 bg-white/95 p-4 backdrop-blur">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
            <p className="text-sm font-semibold text-navy-800">
              {changed.length} change{changed.length === 1 ? "" : "s"} not saved
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setDraft(Object.fromEntries(fields.map((f) => [f.key, f.value])))
                }
              >
                Discard
              </Button>
              <Button variant="brand" size="sm" onClick={() => void save()} disabled={saving}>
                {saving ? <Loader2 className="size-4 animate-spin" /> : null}
                Save changes
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
