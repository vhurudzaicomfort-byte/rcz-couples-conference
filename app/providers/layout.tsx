import { AppShell } from "@/components/app/shell";

export default function ProvidersLayout({ children }: LayoutProps<"/providers">) {
  return <AppShell role="provider">{children}</AppShell>;
}
