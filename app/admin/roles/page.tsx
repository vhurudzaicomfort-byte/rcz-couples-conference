import { ShieldCheck } from "lucide-react";
import { ComingSoon } from "@/components/app/coming-soon";

export const metadata = { title: "Roles & Access" };

export default function AdminRolesPage() {
  return (
    <ComingSoon
      title="Roles & Access"
      description="Manage team members, roles, and granular permissions."
      icon={ShieldCheck}
      backHref="/admin"
      backLabel="Back to admin"
      points={[
        "Role-based access control across every module",
        "Invite secretariat, finance, and volunteer staff",
        "Granular permissions and audit logging",
        "Single sign-on and session management",
      ]}
    />
  );
}
