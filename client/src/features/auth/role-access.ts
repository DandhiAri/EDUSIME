import type { Role } from "@shareit/shared";

export function getHomeByRole(role?: Role | null): string {
  switch (role) {
    case "admin":
    case "guru":
    case "siswa":
      return "/dashboard";
    default:
      return "/login";
  }
}

export function hasRoleAccess(
  userRole: Role | undefined | null,
  allowedRoles?: Role[],
): boolean {
  if (!allowedRoles || allowedRoles.length === 0) return true;
  if (!userRole) return false;
  return allowedRoles.includes(userRole);
}