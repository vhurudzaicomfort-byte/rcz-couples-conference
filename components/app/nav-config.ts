import {
  Inbox,
  LayoutDashboard,
  UserRound,
  CalendarDays,
  CreditCard,
  BedDouble,
  UtensilsCrossed,
  QrCode,
  Bell,
  Settings,
  PlayCircle,
  Video,
  Download,
  Award,
  LifeBuoy,
  Users,
  Wallet,
  BarChart3,
  MessageSquare,
  FileBarChart,
  Building2,
  ShieldCheck,
  Database,
  FileText,
  Handshake,
  Trophy,
  IdCard,
  UserPlus,
  GraduationCap,
  type LucideIcon,
} from "lucide-react";

import { can, type AdminRole, type Permission } from "@/lib/permissions";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
  soon?: boolean;
  /**
   * The permission this screen needs. Items without one are open to every
   * signed-in staff member — the overview and the registrations list are
   * read-only to roles that cannot change anything.
   */
  needs?: Permission;
};

export type NavSection = { title: string; items: NavItem[] };

/**
 * The menu a given role should actually see.
 *
 * Every staff member used to see every item. A Treasurer was shown
 * Communications, Accommodation, Meals and Service Providers, and clicking
 * any of them produced a permission error — the console advertising work
 * it would then refuse. Sections that empty out are dropped entirely
 * rather than left as a heading with nothing under it.
 */
export function navForRole(sections: NavSection[], role: AdminRole | null): NavSection[] {
  if (!role) return sections;
  return sections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => !item.needs || can(role, item.needs)),
    }))
    .filter((section) => section.items.length > 0);
}

export const ATTENDEE_NAV: NavSection[] = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "Couple Profile", href: "/dashboard/profile", icon: UserRound },
      { label: "QR Ticket", href: "/dashboard/ticket", icon: QrCode },
    ],
  },
  {
    title: "Conference",
    items: [
      { label: "Bookings", href: "/dashboard/bookings", icon: BedDouble },
      { label: "Payments", href: "/dashboard/payments", icon: CreditCard },
      { label: "Meals", href: "/dashboard/meals", icon: UtensilsCrossed },
      { label: "Couples Awards", href: "/dashboard/awards", icon: Trophy },
      { label: "Schedule", href: "/dashboard/schedule", icon: CalendarDays },
      { label: "Notifications", href: "/dashboard/notifications", icon: Bell, badge: "2" },
    ],
  },
  {
    title: "Resources",
    items: [
      { label: "Media Centre", href: "/dashboard/media", icon: PlayCircle },
      { label: "Webinars", href: "/dashboard/webinars", icon: Video },
      { label: "Downloads", href: "/dashboard/downloads", icon: Download },
      { label: "Certificates", href: "/dashboard/certificates", icon: Award },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Invite a couple", href: "/dashboard/invite", icon: UserPlus },
      { label: "Help & guides", href: "/dashboard/resources", icon: GraduationCap },
      { label: "Settings", href: "/dashboard/settings", icon: Settings },
      { label: "Help Centre", href: "/dashboard/help", icon: LifeBuoy },
    ],
  },
];

export const ADMIN_NAV: NavSection[] = [
  {
    title: "Command",
    items: [
      { label: "Overview", href: "/admin", icon: LayoutDashboard },
      { label: "Registrations", href: "/admin/attendees", icon: Users },
      { label: "Lanyards & Wristbands", href: "/admin/credentials", icon: IdCard, needs: "credential:print" },
      { label: "Analytics", href: "/admin/analytics", icon: BarChart3, needs: "report:read" },
    ],
  },
  {
    title: "Operations",
    items: [
      { label: "Finance", href: "/admin/finance", icon: Wallet, needs: "payment:verify" },
      { label: "Accommodation", href: "/admin/accommodation", icon: BedDouble, needs: "room:allocate" },
      { label: "Meals", href: "/admin/meals", icon: UtensilsCrossed, needs: "room:allocate" },
      { label: "Reports", href: "/admin/reports", icon: FileBarChart, needs: "report:read" },
    ],
  },
  {
    title: "Engagement",
    items: [
      { label: "Enquiries", href: "/admin/enquiries", icon: Inbox, needs: "comms:send" },
      { label: "Sponsors", href: "/admin/sponsors", icon: Handshake, needs: "comms:send" },
      { label: "Couples Awards", href: "/admin/awards", icon: Trophy },
      { label: "Communications", href: "/admin/communications", icon: MessageSquare, needs: "comms:send" },
      { label: "Service Providers", href: "/providers", icon: Building2, needs: "comms:send" },
    ],
  },
  {
    title: "System",
    items: [
      { label: "Website wording", href: "/admin/content", icon: FileText, needs: "user:manage" },
      { label: "Database updates", href: "/admin/migrate", icon: Database, needs: "user:manage" },
      { label: "Settings", href: "/admin/settings", icon: Settings, needs: "user:manage" },
      { label: "Roles & Access", href: "/admin/roles", icon: ShieldCheck },
      { label: "Resources", href: "/admin/resources", icon: GraduationCap },
    ],
  },
];

export const PROVIDER_NAV: NavSection[] = [
  {
    title: "Provider",
    items: [
      { label: "Dashboard", href: "/providers", icon: LayoutDashboard },
      { label: "Tasks", href: "/providers/tasks", icon: Handshake },
      { label: "Schedule", href: "/providers/schedule", icon: CalendarDays },
      { label: "Invoices", href: "/providers/invoices", icon: Wallet },
      { label: "Messages", href: "/providers/messages", icon: MessageSquare },
    ],
  },
];
