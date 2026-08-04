import { MessageSquare } from "lucide-react";
import { ComingSoon } from "@/components/app/coming-soon";

export const metadata = { title: "Messages" };

export default function ProviderMessagesPage() {
  return (
    <ComingSoon
      title="Messages"
      description="Communicate directly with the conference operations team."
      icon={MessageSquare}
      backHref="/providers"
      backLabel="Back to provider portal"
      points={[
        "Direct thread with the operations team",
        "Share files and coordination notes",
        "Broadcast alerts and acknowledgements",
        "Full message history and search",
      ]}
    />
  );
}
