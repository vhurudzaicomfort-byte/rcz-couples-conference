"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function Switch({
  defaultChecked = false,
  label,
  description,
}: {
  defaultChecked?: boolean;
  label?: string;
  description?: string;
}) {
  const [on, setOn] = useState(defaultChecked);
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4">
      <span>
        {label && <span className="block text-sm font-semibold text-navy-900">{label}</span>}
        {description && <span className="block text-xs text-navy-500">{description}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => setOn((v) => !v)}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors",
          on ? "bg-brand-500" : "bg-navy-200",
        )}
      >
        <span
          className={cn(
            "inline-block size-5 transform rounded-full bg-white shadow transition-transform",
            on ? "translate-x-5" : "translate-x-0.5",
          )}
        />
      </button>
    </label>
  );
}
