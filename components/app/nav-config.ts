import {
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
  Handshake,
  IdCard,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
  soon?: boolean;
};

export type NavSection = { title: string; items: NavItem[] };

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
      { label: "Schedule", href: "/dashboard/schedule", icon: CalendarDays },
      { label: "Notifications", href: "/dashboard/notifications", icon: Bell, badge: "2" },
    ],
  },
  {
    title: "Resources",
    items: [
      { label: "Media Centre", href: "/dashboard/media", icon: PlayCircle, soon: true },
      { label: "Webinars", href: "/dashboard/webinars", icon: Video, soon: true },
      { label: "Downloads", href: "/dashboard/downloads", icon: Download, soon: true },
      { label: "Certificates", href: "/dashboard/certificates", icon: Award, soon: true },
    ],
  },
  {
    title: "Account",
    items: [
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
      { label: "Lanyards & Wristbands", href: "/admin/credentials", icon: IdCard },
      { label: "Analytics", href: "/admin/analytics", icon: BarChart3, soon: true },
    ],
  },
  {
    title: "Operations",
    items: [
      { label: "Finance", href: "/admin/finance", icon: Wallet, soon: true },
      { label: "Accommodation", href: "/admin/accommodation", icon: BedDouble, soon: true },
      { label: "Meals", href: "/admin/meals", icon: UtensilsCrossed, soon: true },
      { label: "Reports", href: "/admin/reports", icon: FileBarChart, soon: true },
    ],
  },
  {
    title: "Engagement",
    items: [
      { label: "Communications", href: "/admin/communications", icon: MessageSquare, soon: true },
      { label: "Service Providers", href: "/providers", icon: Building2 },
    ],
  },
  {
    title: "System",
    items: [
      { label: "Settings", href: "/admin/settings", icon: Settings, soon: true },
      { label: "Roles & Access", href: "/admin/roles", icon: ShieldCheck, soon: true },
    ],
  },
];

export const PROVIDER_NAV: NavSection[] = [
  {
    title: "Provider",
    items: [
      { label: "Dashboard", href: "/providers", icon: LayoutDashboard },
      { label: "Tasks", href: "/providers/tasks", icon: Handshake, soon: true },
      { label: "Schedule", href: "/providers/schedule", icon: CalendarDays, soon: true },
      { label: "Invoices", href: "/providers/invoices", icon: Wallet, soon: true },
      { label: "Messages", href: "/providers/messages", icon: MessageSquare, soon: true },
    ],
  },
];
