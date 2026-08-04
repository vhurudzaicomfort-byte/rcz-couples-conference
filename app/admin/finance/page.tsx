import { Wallet } from "lucide-react";
import { ComingSoon } from "@/components/app/coming-soon";

export const metadata = { title: "Finance Dashboard" };

export default function AdminFinancePage() {
  return (
    <ComingSoon
      title="Finance Dashboard"
      description="Reconcile payments, track outstanding balances, and manage payouts."
      icon={Wallet}
      backHref="/admin"
      backLabel="Back to admin"
      points={[
        "Real-time collections and outstanding ledger",
        "Instalment tracking with automated reminders",
        "Provider invoicing and payout scheduling",
        "Reconciliation and financial exports",
      ]}
    />
  );
}
