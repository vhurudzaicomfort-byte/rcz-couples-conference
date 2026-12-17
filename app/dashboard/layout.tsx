import { AppShell } from "@/components/app/shell";
import { EnquiryWidget } from "@/components/site/enquiry-widget";

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <AppShell role="attendee">
      {children}
      {/* Signed-in couples get the same widget; the endpoint reads their
          session and attaches the enquiry to their registration, so staff
          see who is asking without matching email addresses by eye. */}
      <EnquiryWidget source="portal" />
    </AppShell>
  );
}
