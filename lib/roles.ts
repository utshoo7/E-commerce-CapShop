// lib/roles.ts
import { Role, PermissionType } from '@/app/generated/prisma/enums';

// Role Hierarchy
export const ROLE_HIERARCHY: Record<Role, number> = {
  CUSTOMER: 1,
  MODERATOR: 2,
  VENDOR: 3,
  ADMIN: 4,
};

// Default Permissions for Each Role
export const ROLE_PERMISSIONS: Record<Role, PermissionType[]> = {
  CUSTOMER: [
    'READ',
    'CREATE', // Can create orders
  ],
  MODERATOR: [
    'READ',
    'UPDATE',
    'VIEW_ANALYTICS',
  ],
  VENDOR: [
    'READ',
    'CREATE',
    'UPDATE',
    'MANAGE_PRODUCTS',
  ],
  ADMIN: [
    'CREATE',
    'READ',
    'UPDATE',
    'DELETE',
    'MANAGE_USERS',
    'MANAGE_PRODUCTS',
    'MANAGE_ORDERS',
    'MANAGE_CATEGORIES',
    'VIEW_ANALYTICS',
    'MANAGE_PERMISSIONS',
  ],
};

// Check if user has permission
export function hasPermission(userRole: Role, permission: PermissionType): boolean {
  const rolePermissions = ROLE_PERMISSIONS[userRole];
  return rolePermissions.includes(permission);
}

// Check if user role is higher or equal
export function isRoleHigherOrEqual(userRole: Role, comparisonRole: Role): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[comparisonRole];
}

// Get user role display name
export function getRoleDisplayName(role: Role): string {
  const displayNames: Record<Role, string> = {
    CUSTOMER: 'Customer',
    MODERATOR: 'Moderator',
    VENDOR: 'Vendor',
    ADMIN: 'Administrator',
  };
  return displayNames[role];
}

// Get role badge color
export function getRoleBadgeColor(role: Role): string {
  const colors: Record<Role, string> = {
    CUSTOMER: 'bg-blue-100 text-blue-800',
    MODERATOR: 'bg-yellow-100 text-yellow-800',
    VENDOR: 'bg-purple-100 text-purple-800',
    ADMIN: 'bg-red-100 text-red-800',
  };
  return colors[role];
}
