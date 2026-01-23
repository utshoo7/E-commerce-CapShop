// prisma/seed-permissions.ts
import prisma from '@/lib/prisma';
import { Role, PermissionType } from '@/app/generated/prisma/client';

// Define default permissions for each role
const rolePermissions: Record<Role, PermissionType[]> = {
  CUSTOMER: ['READ', 'CREATE'],
  MODERATOR: ['READ', 'UPDATE', 'VIEW_ANALYTICS'],
  VENDOR: ['READ', 'CREATE', 'UPDATE', 'MANAGE_PRODUCTS'],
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

// All available permissions with descriptions
const permissionDescriptions: Record<PermissionType, string> = {
  CREATE: 'Create new resources',
  READ: 'View and read resources',
  UPDATE: 'Edit existing resources',
  DELETE: 'Delete resources',
  MANAGE_USERS: 'Manage user accounts and roles',
  MANAGE_PRODUCTS: 'Manage products and inventory',
  MANAGE_ORDERS: 'Manage customer orders',
  MANAGE_CATEGORIES: 'Manage product categories',
  VIEW_ANALYTICS: 'View analytics and reports',
  MANAGE_PERMISSIONS: 'Manage user permissions and roles',
};

async function seedPermissions() {
  try {
    console.log('🌱 Seeding permissions...');

    // Create all permissions if they don't exist
    for (const [permissionType, description] of Object.entries(
      permissionDescriptions
    )) {
      await prisma.permission.upsert({
        where: { name: permissionType as PermissionType },
        update: { description },
        create: {
          name: permissionType as PermissionType,
          description,
        },
      });
    }

    console.log('✅ Permissions created');

    // Create role-permission mappings
    for (const [role, permissions] of Object.entries(rolePermissions)) {
      for (const permission of permissions) {
        const permissionRecord = await prisma.permission.findUnique({
          where: { name: permission as PermissionType },
        });

        if (permissionRecord) {
          await prisma.rolePermission.upsert({
            where: {
              role_permissionId: {
                role: role as Role,
                permissionId: permissionRecord.id,
              },
            },
            update: {},
            create: {
              role: role as Role,
              permissionId: permissionRecord.id,
            },
          });
        }
      }
    }

    console.log('✅ Role-permission mappings created');
    console.log('🌱 Permissions seed completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding permissions:', error);
    throw error;
  }
}

seedPermissions()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
