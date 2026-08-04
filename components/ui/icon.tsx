import {
  Mic,
  HeartHandshake,
  Music4,
  Presentation,
  Users,
  Mountain,
  HandHeart,
  Award,
  BedDouble,
  UtensilsCrossed,
  Ticket,
  Briefcase,
  Library,
  QrCode,
  MapPinned,
  Bus,
  Wallet,
  CircleDollarSign,
  UserCheck,
  type LucideIcon,
} from "lucide-react";

/** Named lucide icons referenced from data modules. */
export const ICONS: Record<string, LucideIcon> = {
  Mic,
  HeartHandshake,
  Music4,
  Presentation,
  Users,
  Mountain,
  HandHeart,
  Award,
  BedDouble,
  UtensilsCrossed,
  Ticket,
  Briefcase,
  Library,
  QrCode,
  MapPinned,
  Bus,
  Wallet,
  CircleDollarSign,
  UserCheck,
};

export function Icon({
  name,
  className,
  size = 20,
  strokeWidth = 2,
}: {
  name: string;
  className?: string;
  size?: number;
  strokeWidth?: number;
}) {
  const Cmp = ICONS[name] ?? Award;
  return <Cmp className={className} size={size} strokeWidth={strokeWidth} />;
}
