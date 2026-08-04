import { Award } from "lucide-react";
import { ComingSoon } from "@/components/app/coming-soon";

export const metadata = { title: "Certificates" };

export default function CertificatesPage() {
  return (
    <ComingSoon
      title="Certificates"
      description="Download your signed certificate of participation after the conference."
      icon={Award}
      backHref="/dashboard"
      backLabel="Back to dashboard"
      points={[
        "Personalised certificate for both spouses",
        "Verified digital keepsake with QR authentication",
        "High-resolution print-ready PDF",
        "Shareable badge for social profiles",
      ]}
    />
  );
}
