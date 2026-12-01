import { User, Bell, ShieldCheck, Globe } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Field, Input, Label, Select } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button, buttonVariants } from "@/components/ui/button";
import { DEMO_COUPLE } from "@/lib/demo";

export const metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <div>
      <PageHeader title="Settings" description="Manage your account, notifications, and preferences." />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Account */}
        <Card className="p-6">
          <SectionTitle icon={User} title="Account details" />
          <div className="mt-5 grid gap-4">
            <Field label="Couple display name" htmlFor="name">
              <Input id="name" defaultValue={DEMO_COUPLE.displayName} />
            </Field>
            <Field label="Contact email" htmlFor="email">
              <Input id="email" type="email" defaultValue={DEMO_COUPLE.email} />
            </Field>
            <Field label="Phone" htmlFor="phone">
              <Input id="phone" defaultValue={DEMO_COUPLE.phone} />
            </Field>
            <Field label="Congregation" htmlFor="church">
              <Input id="church" defaultValue={DEMO_COUPLE.church} />
            </Field>
          </div>
          <div className="mt-5">
            <Button variant="brand" size="sm">Save changes</Button>
          </div>
        </Card>

        <div className="flex flex-col gap-4">
          {/* Notifications */}
          <Card className="p-6">
            <SectionTitle icon={Bell} title="Notifications" />
            <div className="mt-5 space-y-4">
              <Switch defaultChecked label="Email reminders" description="Payment and schedule reminders" />
              <Switch defaultChecked label="SMS alerts" description="Time-sensitive updates by text" />
              <Switch label="Marketing updates" description="News about future conferences" />
              <Switch defaultChecked label="Session notifications" description="Alerts before sessions begin" />
            </div>
          </Card>

          {/* Preferences */}
          <Card className="p-6">
            <SectionTitle icon={Globe} title="Preferences" />
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="lang">Language</Label>
                <Select id="lang" defaultValue="en">
                  <option value="en">English</option>
                  <option value="sn">Shona</option>
                  <option value="nd">Ndebele</option>
                </Select>
              </div>
              <div>
                <Label htmlFor="tz">Time zone</Label>
                <Select id="tz" defaultValue="cat">
                  <option value="cat">CAT (UTC+2)</option>
                  <option value="sast">SAST (UTC+2)</option>
                </Select>
              </div>
            </div>
          </Card>

          {/* Security */}
          <Card className="p-6">
            <SectionTitle icon={ShieldCheck} title="Security" />
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button className={buttonVariants({ variant: "outline", size: "sm" })}>Change password</button>
              <button className={buttonVariants({ variant: "outline", size: "sm" })}>Enable two-factor auth</button>
            </div>
            <p className="mt-4 text-xs text-navy-400">
              Last sign-in from Harare, Zimbabwe · Chrome on Windows
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ icon: Icon, title }: { icon: typeof User; title: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="inline-flex size-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
        <Icon className="size-4.5" />
      </span>
      <h3 className="font-bold text-navy-900">{title}</h3>
    </div>
  );
}
