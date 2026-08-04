import { Wallet } from "lucide-react";
import { ComingSoon } from "@/components/app/coming-soon";

export const metadata = { title: "Invoices" };

export default function ProviderInvoicesPage() {
  return (
    <ComingSoon
      title="Invoices"
      description="Submit invoices and track payment status."
      icon={Wallet}
      backHref="/providers"
      backLabel="Back to provider portal"
      points={[
        "Submit and manage invoices online",
        "Real-time approval and payment status",
        "Purchase order matching",
        "Downloadable statements and receipts",
      ]}
    />
  );
}
