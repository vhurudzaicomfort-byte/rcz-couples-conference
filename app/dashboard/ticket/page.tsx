"use client";

import { useMemo, useState } from "react";
import { Printer, Share2, IdCard, Check } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Lanyard } from "@/components/credentials/lanyard";
import { Wristband } from "@/components/credentials/wristband";
import { DEMO_COUPLE } from "@/lib/demo";
import { CONFERENCE } from "@/lib/conference";
import { issueCredentials, type CredentialFormat } from "@/lib/credentials";
import { cn } from "@/lib/utils";

export default function TicketPage() {
  const [format, setFormat] = useState<CredentialFormat>("lanyard");
  const [shared, setShared] = useState(false);

  /**
   * One credential per spouse — meals, sessions and the fire register are
   * all counted per head, so a single shared couple ticket will not do.
   * Derivation is deterministic, so this matches whatever the organisers
   * printed for the same people.
   */
  const credentials = useMemo(
    () =>
      issueCredentials({
        registrationRef: DEMO_COUPLE.coupleId,
        congregation: DEMO_COUPLE.church,
        city: DEMO_COUPLE.city,
        people: DEMO_COUPLE.spouses.map((s, i) => ({
          personRef: i === 0 ? "s1" : "s2",
          fullName: s.name,
          role: "attendee" as const,
          dietary: s.dietary,
        })),
      }),
    [],
  );

  async function share() {
    const text = credentials
      .map((c) => `${c.fullName} — ${c.code}`)
      .join("\n");
    const payload = {
      title: `RCI Couples Conference ${CONFERENCE.year} tickets`,
      text: `Our conference credentials:\n${text}\n${CONFERENCE.dateLabel} · ${CONFERENCE.venue}`,
    };
    try {
      if (navigator.share) {
        await navigator.share(payload);
        return;
      }
      await navigator.clipboard.writeText(payload.text);
      setShared(true);
      setTimeout(() => setShared(false), 2500);
    } catch {
      // The user dismissed the share sheet — nothing to recover from.
    }
  }

  return (
    <div>
      <div className="print-hide">
        <PageHeader
          title="Your conference credentials"
          description="One credential per spouse, each with its own QR code. Print them at home or show the QR on your phone at check-in."
          actions={
            <>
              <Button variant="outline" size="sm" onClick={share}>
                {shared ? (
                  <>
                    <Check className="size-4" /> Copied
                  </>
                ) : (
                  <>
                    <Share2 className="size-4" /> Share
                  </>
                )}
              </Button>
              <Button variant="brand" size="sm" onClick={() => window.print()}>
                <Printer className="size-4" /> Print
              </Button>
            </>
          }
        />

        <div className="mb-6 flex flex-wrap items-center gap-3">
          <Badge tone="green">
            <Check className="size-3" /> {DEMO_COUPLE.status}
          </Badge>
          <div className="flex gap-2">
            <FormatToggle
              active={format === "lanyard"}
              onClick={() => setFormat("lanyard")}
              label="Lanyard"
            />
            <FormatToggle
              active={format === "wristband"}
              onClick={() => setFormat("wristband")}
              label="Wristband"
            />
          </div>
        </div>

        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-navy-600">
          <IdCard className="size-4 text-brand-600" />
          {credentials.length} credentials for {DEMO_COUPLE.displayName}
        </div>
      </div>

      <style>{`@page { size: A4 ${
        format === "wristband" ? "landscape" : "portrait"
      }; margin: 6mm; }`}</style>

      <div className="credential-sheet" data-credential-sheet={format}>
        {credentials.map((c) =>
          format === "lanyard" ? (
            <Lanyard key={c.code} credential={c} />
          ) : (
            <Wristband key={c.code} credential={c} />
          ),
        )}
      </div>

      <p className="print-hide mt-6 max-w-prose text-xs text-navy-400">
        Each QR code is unique to one person and is checked at every scan
        point — entry, meals and sessions. Please do not share the codes
        publicly or post them online.
      </p>
    </div>
  );
}

function FormatToggle({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors",
        active
          ? "bg-brand-500 text-white"
          : "bg-navy-50 text-navy-600 hover:bg-navy-100",
      )}
    >
      {label}
    </button>
  );
}
