/**
 * Roles, and what each one may do.
 *
 * Deliberately free of "server-only": the console's menu has to know what
 * a role can reach in order to stop offering work the API would then
 * refuse, and that menu renders on the client. Nothing here touches a
 * session, a cookie or the database — it is a table of what each role may
 * do, which is as safe in a browser as it is on a server.
 *
 * This decides only what is SHOWN. Enforcement stays in the route
 * handlers, where requireStaff reads the session and checks the same
 * table. Hiding a menu item is a courtesy; refusing the request is the
 * control.
 */

/**
 * The roles, in descending order of reach. Kept as a const array rather
 * than a bare union so the API can validate against it and the console can
 * render it without either drifting from the other.
 */
export const ADMIN_ROLES = [
  "SUPER_ADMIN",
  "TREASURER",
  "SECRETARY",
  "LOGISTICS",
  "VIEWER",
] as const;

export type AdminRole = (typeof ADMIN_ROLES)[number];

export const PERMISSIONS = {
  "payment:verify": ["SUPER_ADMIN", "TREASURER"],
  "payment:reject": ["SUPER_ADMIN", "TREASURER"],
  "registration:edit": ["SUPER_ADMIN", "SECRETARY"],
  "registration:cancel": ["SUPER_ADMIN"],
  "room:allocate": ["SUPER_ADMIN", "LOGISTICS"],
  "credential:print": ["SUPER_ADMIN", "SECRETARY", "LOGISTICS"],
  "comms:send": ["SUPER_ADMIN", "SECRETARY"],
  "user:manage": ["SUPER_ADMIN"],
  "report:read": [
    "SUPER_ADMIN",
    "TREASURER",
    "SECRETARY",
    "LOGISTICS",
    "VIEWER",
  ],
} as const satisfies Record<string, readonly AdminRole[]>;

export type Permission = keyof typeof PERMISSIONS;

export function can(role: AdminRole, permission: Permission): boolean {
  return (PERMISSIONS[permission] as readonly AdminRole[]).includes(role);
}
