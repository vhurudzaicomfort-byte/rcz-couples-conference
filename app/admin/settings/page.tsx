"use client";

import { useState } from "react";
import { Save, Check, AlertTriangle } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { ChangePassword } from "@/components/admin/change-password";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Field } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  CONFERENCE,
  ACCOMMODATION_OPTIONS,
  TRANSPORT_OPTIONS,
  PAYMENT_METHODS,
  PAYMENT_DETAILS_CONFIRMED,
} from "@/lib/conference";

export default function AdminSettingsPage() {
  const [saved, setSaved] = useState(false);

  // Conference details
  const [name, setName] = useState<string>(CONFERENCE.name);
  const [theme, setTheme] = useState<string>(CONFERENCE.theme);
  const [venue, setVenue] = useState<string>(CONFERENCE.venue);
  const [dates, setDates] = useState<string>(CONFERENCE.dateLabel);
  const [fee, setFee] = useState(String(CONFERENCE.priceUSD));
  const [deposit, setDeposit] = useState(String(CONFERENCE.depositPercent));
  const [closes, setCloses] = useState<string>(CONFERENCE.registrationCloses);
  const [capacity, setCapacity] = useState(String(CONFERENCE.seatsTotal));

  // Toggles
  const [registrationOpen, setRegistrationOpen] = useState(true);
  const [allowRegisterOthers, setAllowRegisterOthers] = useState(true);
  const [requirePop, setRequirePop] = useState(true);
  const [autoIssueTickets, setAutoIssueTickets] = useState(true);
  const [waitlist, setWaitlist] = useState(false);

  // Payment destinations
  const [bankName, setBankName] = useState("");
  const [bankAccountName, setBankAccountName] = useState("");
  const [bankBranch, setBankBranch] = useState("");
  const [ecocash, setEcocash] = useState("");

  function save() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Conference details, registration rules and payment destinations."
        actions={
          <Button variant="brand" size="sm" onClick={save}>
            {saved ? (
              <>
                <Check className="size-4" /> Saved
              </>
            ) : (
              <>
                <Save className="size-4" /> Save changes
              </>
            )}
          </Button>
        }
      />

      <div className="mb-6">
        <ChangePassword />
      </div>

      {!PAYMENT_DETAILS_CONFIRMED && (
        <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-orange-200 bg-orange-50/70 p-4 text-sm text-navy-700">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-orange-600" />
          <span>
            <strong>Payment destinations are not configured.</strong> Until the
            bank account and EcoCash number below are filled in, the
            registration form asks couples to phone for details rather than
            showing a destination to pay into.
          </span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Conference */}
        <Card className="p-5">
          <h2 className="text-lg font-bold text-navy-900">Conference</h2>
          <div className="mt-4 space-y-4">
            <Field label="Conference name" htmlFor="s-name">
              <Input id="s-name" value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label="Theme" htmlFor="s-theme">
              <Input id="s-theme" value={theme} onChange={(e) => setTheme(e.target.value)} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Venue" htmlFor="s-venue">
                <Input id="s-venue" value={venue} onChange={(e) => setVenue(e.target.value)} />
              </Field>
              <Field label="Dates" htmlFor="s-dates">
                <Input id="s-dates" value={dates} onChange={(e) => setDates(e.target.value)} />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Capacity (couples)" htmlFor="s-capacity">
                <Input id="s-capacity" value={capacity} onChange={(e) => setCapacity(e.target.value)} inputMode="numeric" />
              </Field>
              <Field label="Registration closes" htmlFor="s-closes">
                <Input id="s-closes" type="date" value={closes} onChange={(e) => setCloses(e.target.value)} />
              </Field>
            </div>
          </div>
        </Card>

        {/* Fees */}
        <Card className="p-5">
          <h2 className="text-lg font-bold text-navy-900">Fees</h2>
          <div className="mt-4 space-y-4">
            <Field
              label="Camping fee (USD)"
              htmlFor="s-fee"
              hint="Per couple, excluding accommodation."
            >
              <Input id="s-fee" value={fee} onChange={(e) => setFee(e.target.value)} inputMode="numeric" />
            </Field>
            <Field
              label="Deposit (%)"
              htmlFor="s-deposit"
              hint={`Currently USD $${Math.round((Number(fee) || 0) * (Number(deposit) || 0) / 100)} secures a place.`}
            >
              <Input id="s-deposit" value={deposit} onChange={(e) => setDeposit(e.target.value)} inputMode="numeric" />
            </Field>
          </div>

          <h3 className="mt-6 font-bold text-navy-900">Registration rules</h3>
          <div className="mt-3 divide-y divide-navy-50">
            <Toggle label="Registration open" description="Accept new registrations." checked={registrationOpen} onChange={setRegistrationOpen} />
            <Toggle label="Allow registering for others" description="One person may submit another couple's details." checked={allowRegisterOthers} onChange={setAllowRegisterOthers} />
            <Toggle label="Require proof of payment" description="Block submission until a POP is attached." checked={requirePop} onChange={setRequirePop} />
            <Toggle label="Issue tickets automatically" description="Issue credentials the moment a payment is verified." checked={autoIssueTickets} onChange={setAutoIssueTickets} />
            <Toggle label="Waiting list" description="Collect registrations once capacity is reached." checked={waitlist} onChange={setWaitlist} />
          </div>
        </Card>

        {/* Payment destinations */}
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-navy-900">
              Payment destinations
            </h2>
            <Badge tone={PAYMENT_DETAILS_CONFIRMED ? "green" : "orange"}>
              {PAYMENT_DETAILS_CONFIRMED ? "Configured" : "Not configured"}
            </Badge>
          </div>
          <p className="mt-0.5 text-sm text-navy-500">
            These appear on the registration form as the destination couples pay
            into. Double-check every digit before saving.
          </p>

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <div>
              <h3 className="font-bold text-navy-800">Bank transfer</h3>
              <div className="mt-3 space-y-4">
                <Field label="Account name" htmlFor="s-acc-name">
                  <Input id="s-acc-name" value={bankAccountName} onChange={(e) => setBankAccountName(e.target.value)} placeholder="Reformed Church International" />
                </Field>
                <Field label="Bank" htmlFor="s-bank">
                  <Input id="s-bank" value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="e.g. CBZ Bank" />
                </Field>
                <Field label="Branch" htmlFor="s-branch">
                  <Input id="s-branch" value={bankBranch} onChange={(e) => setBankBranch(e.target.value)} placeholder="e.g. Masvingo" />
                </Field>
                <Field
                  label="Account number"
                  htmlFor="s-accno"
                  hint="Entered by an administrator only — never shown in full in exports."
                >
                  <Input id="s-accno" placeholder="Enter the account number" inputMode="numeric" />
                </Field>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-navy-800">EcoCash</h3>
              <div className="mt-3 space-y-4">
                <Field
                  label="Treasurer EcoCash number"
                  htmlFor="s-ecocash"
                  hint="The number couples send their EcoCash payment to."
                >
                  <Input
                    id="s-ecocash"
                    value={ecocash}
                    onChange={(e) => setEcocash(e.target.value)}
                    placeholder="+263 77 000 0000"
                  />
                </Field>
                <Field label="Registered name" htmlFor="s-eco-name">
                  <Input id="s-eco-name" placeholder="Name the number is registered to" />
                </Field>
                <Field label="Payment instructions" htmlFor="s-eco-note">
                  <Textarea
                    id="s-eco-note"
                    rows={4}
                    placeholder="Any extra guidance shown beside the payment details…"
                  />
                </Field>
              </div>
            </div>
          </div>
        </Card>

        {/* Option sets */}
        <Card className="p-5">
          <h2 className="text-lg font-bold text-navy-900">Accommodation options</h2>
          <p className="mt-0.5 text-sm text-navy-500">
            Shown in the registration dropdown.
          </p>
          <ul className="mt-4 divide-y divide-navy-50">
            {ACCOMMODATION_OPTIONS.map((o) => (
              <li key={o.value} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="text-sm font-semibold text-navy-800">{o.label}</p>
                  {o.note && <p className="text-xs text-navy-500">{o.note}</p>}
                </div>
                <Badge tone={o.selfArranged ? "neutral" : "green"}>
                  {o.selfArranged ? "No room held" : "Partner venue"}
                </Badge>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-5">
          <h2 className="text-lg font-bold text-navy-900">Transport options</h2>
          <p className="mt-0.5 text-sm text-navy-500">
            Shown in the registration dropdown.
          </p>
          <ul className="mt-4 divide-y divide-navy-50">
            {TRANSPORT_OPTIONS.map((o) => (
              <li key={o.value} className="flex items-center justify-between py-2.5">
                <p className="text-sm font-semibold text-navy-800">{o.label}</p>
                {o.detailPrompt && (
                  <span className="text-xs text-navy-400">Asks for detail</span>
                )}
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <h2 className="text-lg font-bold text-navy-900">Payment methods</h2>
          <ul className="mt-4 divide-y divide-navy-50">
            {PAYMENT_METHODS.map((m) => (
              <li key={m.value} className="flex items-start justify-between gap-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-navy-800">{m.label}</p>
                  <p className="text-xs text-navy-500">{m.description}</p>
                </div>
                <Badge tone={m.details.length ? "green" : "orange"}>
                  {m.details.length ? "Ready" : "Awaiting details"}
                </Badge>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-semibold text-navy-800">{label}</p>
        <p className="text-xs text-navy-500">{description}</p>
      </div>
      <Switch checked={checked} onChange={onChange} label={label} />
    </div>
  );
}
