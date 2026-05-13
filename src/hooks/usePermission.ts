import { useAuth } from "@/store/auth";
import { useRBAC, resolveRoleIdForUser, type Role } from "@/store/rbac";
import type { Permission } from "@/lib/permissions";

export function useCurrentRole(): Role | null {
  const userId = useAuth((s) => s.currentUserId);
  const legacyRole = useAuth((s) => {
    const u = userId ? s.users.find((x) => x.id === userId) : null;
    return u?.role ?? null;
  });
  const userRoleMap = useRBAC((s) => s.userRoleMap);
  const roles = useRBAC((s) => s.roles);

  if (!userId || !legacyRole) return null;
  const roleId = resolveRoleIdForUser({ userId, legacyRole, userRoleMap });
  return roles.find((r) => r.id === roleId) ?? null;
}

export function usePermission(permission: Permission | Permission[]): boolean {
  const role = useCurrentRole();
  if (!role) return false;
  if (role.isAdmin) return true;
  const perms = Array.isArray(permission) ? permission : [permission];
  return perms.every((p) => role.permissions.includes(p));
}

// Returns true if user has ANY of the listed permissions.
export function useAnyPermission(permissions: Permission[]): boolean {
  const role = useCurrentRole();
  if (!role) return false;
  if (role.isAdmin) return true;
  return permissions.some((p) => role.permissions.includes(p));
}

export function useIsAdmin(): boolean {
  const role = useCurrentRole();
  return !!role?.isAdmin;
}
