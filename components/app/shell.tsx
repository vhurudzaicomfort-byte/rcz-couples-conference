"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Menu,
  X,
  Search,
  Bell,
  ChevronDown,
  LogOut,
  Home,
  UserRound,
  Settings,
} from "lucide-react";
import { Seal } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import {
  ATTENDEE_NAV,
  ADMIN_NAV,
  navForRole,
  PROVIDER_NAV,
  type NavSection,
} from "@/components/app/nav-config";
import { InstallApp } from "@/components/pwa/install-app";
import { clearOfflineTicket } from "@/lib/offline-ticket";
import { useIdentity } from "@/lib/use-identity";
import { coupleInitials } from "@/lib/utils";
import { cn } from "@/lib/utils";

type Role = "attendee" | "admin" | "provider";

/**
 * Who the chrome says you are.
 *
 * The attendee entry used to be a fixture, so every couple signed in and
 * saw a different couple's name and email in their own portal header. The
 * name now comes from the session; these are only the fallbacks shown while
 * it loads or when there is no session to read.
 */
const ROLE_META: Record<
  Role,
  { nav: NavSection[]; label: string; who: string; email: string }
> = {
  attendee: { nav: ATTENDEE_NAV, label: "Attendee Portal", who: "Your account", email: "" },
  admin: { nav: ADMIN_NAV, label: "Admin Console", who: "Conference office", email: "" },
  provider: { nav: PROVIDER_NAV, label: "Provider Portal", who: "Service provider", email: "" },
};

function SidebarNav({
  nav,
  pathname,
  onNavigate,
}: {
  nav: NavSection[];
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className="flex flex-col gap-6 px-3 py-4">
      {nav.map((section) => (
        <div key={section.title}>
          <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-[0.12em] text-navy-400">
            {section.title}
          </p>
          <ul className="space-y-0.5">
            {section.items.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/dashboard" &&
                  item.href !== "/admin" &&
                  item.href !== "/providers" &&
                  pathname.startsWith(item.href));
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                      active
                        ? "bg-brand-50 text-brand-700"
                        : "text-navy-600 hover:bg-navy-50 hover:text-navy-900",
                    )}
                  >
                    <item.icon
                      className={cn(
                        "size-4.5 shrink-0",
                        active ? "text-brand-600" : "text-navy-400 group-hover:text-navy-600",
                      )}
                    />
                    <span className="flex-1">{item.label}</span>
                    {item.badge && <Badge tone="brand">{item.badge}</Badge>}
                    {item.soon && (
                      <span className="text-[9px] font-bold uppercase tracking-wide text-navy-400">
                        Soon
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function AppShell({
  role,
  children,
}: {
  role: Role;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const meta = ROLE_META[role];
  const identity = useIdentity(role);
  // Until the session answers, the unfiltered menu would flash every item
  // and then remove most of them. Showing nothing for that moment is
  // calmer, and only applies to the console.
  const nav =
    role === "admin" ? navForRole(meta.nav, identity.staffRole) : meta.nav;

  /**
   * Whether the other portal is actually reachable.
   *
   * The two sides are separate sessions on purpose — a staff sign-in must
   * not open couples' portals, and a couple's must not open the console.
   * So this switch only works for someone who holds both: a committee
   * member who has also registered as a couple and signed in to the
   * portal. Shown to anyone else it is a button that bounces them to a
   * sign-in page for no stated reason.
   */
  const [otherPortal, setOtherPortal] = useState(false);
  useEffect(() => {
    const probe = role === "admin" ? "/api/portal/me" : "/api/admin/session";
    fetch(probe)
      .then((r) => setOtherPortal(r.ok))
      .catch(() => setOtherPortal(false));
  }, [role]);
  const who = identity.who ?? meta.who;
  const email = identity.email ?? meta.email;

  return (
    <div className="min-h-screen bg-canvas">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-navy-100 bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-navy-100 px-5">
          <Seal size={34} />
          <div className="leading-tight">
            <p className="text-sm font-extrabold text-navy-900">RCI Conference</p>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-600">
              {meta.label}
            </p>
          </div>
        </div>
        <div className="scroll-slim flex-1 overflow-y-auto">
          <SidebarNav nav={nav} pathname={pathname} />
        </div>
        <div className="border-t border-navy-100 p-3">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-navy-600 transition-colors hover:bg-navy-50"
          >
            <Home className="size-4.5 text-navy-400" />
            Back to website
          </Link>
        </div>
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <div className="lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-navy-950/40 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-white"
            >
              <div className="flex h-16 items-center justify-between border-b border-navy-100 px-5">
                <div className="flex items-center gap-2.5">
                  <Seal size={32} />
                  <p className="text-sm font-extrabold text-navy-900">RCI Conference</p>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="rounded-lg p-1.5 text-navy-500 hover:bg-navy-50"
                >
                  <X className="size-5" />
                </button>
              </div>
              <div className="scroll-slim flex-1 overflow-y-auto">
                <SidebarNav nav={nav} pathname={pathname} onNavigate={() => setOpen(false)} />
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main column */}
      <div className="lg:pl-72">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-navy-100 bg-white/85 px-4 backdrop-blur-md sm:px-6">
          <button
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="inline-flex size-10 items-center justify-center rounded-xl border border-navy-200 text-navy-700 lg:hidden"
          >
            <Menu className="size-5" />
          </button>

          <div className="relative hidden max-w-sm flex-1 sm:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-navy-400" />
            <input
              type="search"
              placeholder="Search bookings, sessions, people…"
              className="h-10 w-full rounded-xl border border-navy-200 bg-navy-50/50 pl-9 pr-3 text-sm text-navy-900 placeholder:text-navy-400 focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-500/15"
            />
          </div>

          <div className="ml-auto flex items-center gap-1.5">
            {/* Portal switch */}
            <div
              className={cn(
                "hidden items-center rounded-xl border border-navy-200 bg-navy-50/60 p-0.5 text-xs font-semibold",
                otherPortal ? "md:flex" : "hidden",
              )}
            >
              <Link
                href="/dashboard"
                className={cn(
                  "rounded-lg px-2.5 py-1.5 transition-colors",
                  role === "attendee" ? "bg-white text-navy-900 shadow-soft" : "text-navy-500 hover:text-navy-800",
                )}
              >
                Attendee
              </Link>
              <Link
                href="/admin"
                className={cn(
                  "rounded-lg px-2.5 py-1.5 transition-colors",
                  role === "admin" ? "bg-white text-navy-900 shadow-soft" : "text-navy-500 hover:text-navy-800",
                )}
              >
                Admin
              </Link>
            </div>

            <Link
              href={role === "admin" ? "/admin" : "/dashboard/notifications"}
              aria-label="Notifications"
              className="relative inline-flex size-10 items-center justify-center rounded-xl text-navy-600 hover:bg-navy-50"
            >
              <Bell className="size-5" />
              <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-orange-500 ring-2 ring-white" />
            </Link>

            {/* Profile */}
            <div className="relative">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-xl py-1 pl-1 pr-2 hover:bg-navy-50"
              >
                <span className="inline-flex size-9 items-center justify-center rounded-full bg-navy-800 text-xs font-bold text-white">
                  {coupleInitials(who)}
                </span>
                <ChevronDown className="hidden size-4 text-navy-400 sm:block" />
              </button>
              <AnimatePresence>
                {menuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 z-20 mt-2 w-60 overflow-hidden rounded-2xl border border-navy-100 bg-white p-1.5 shadow-lift"
                    >
                      <div className="rounded-xl px-3 py-2.5">
                        <p className="truncate text-sm font-bold text-navy-900">{who}</p>
                        <p className="truncate text-xs text-navy-500">{email}</p>
                      </div>
                      <div className="my-1 h-px bg-navy-100" />
                      <Link href="/dashboard/profile" onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-navy-700 hover:bg-navy-50">
                        <UserRound className="size-4 text-navy-400" /> View profile
                      </Link>
                      <Link href="/dashboard/settings" onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-navy-700 hover:bg-navy-50">
                        <Settings className="size-4 text-navy-400" /> Settings
                      </Link>
                      <div className="my-1 h-px bg-navy-100" />
                      {/* This was a plain link to /login, which left the
                          session cookie in place — the next person on the
                          device was still signed in. It now ends the
                          session on the server and wipes the offline
                          ticket before leaving. */}
                      <button
                        type="button"
                        onClick={async () => {
                          setMenuOpen(false);
                          clearOfflineTicket();
                          try {
                            await fetch(
                              role === "attendee"
                                ? "/api/portal/logout"
                                : "/api/admin/logout",
                              { method: "POST" },
                            );
                          } catch {
                            // Offline: the cookie outlives this attempt, so
                            // send them to sign-in rather than pretending.
                          }
                          window.location.href = "/login";
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="size-4" /> Sign out
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            {/* The portal and the console are the app, not just the public
                site, so the offer belongs wherever someone is actually
                working. It hides itself once installed, and for good once
                dismissed. */}
            <InstallApp
              variant="banner"
              headline={
                role === "admin"
                  ? "Install the console"
                  : "Install the conference app"
              }
              blurb={
                role === "admin"
                  ? "Opens full screen from your home screen or desktop as an application."
                  : "Your ticket, programme and notices in one tap."
              }
            />
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
