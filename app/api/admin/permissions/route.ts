// app/api/admin/permissions/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { withRole } from '@/lib/auth-middleware';
import prisma from '@/lib/prisma';

type Role = 'ADMIN' | 'CUSTOMER' | 'MODERATOR' | 'VENDOR';

export async function GET(request: NextRequest) {
  return withRole(request, 'ADMIN', async (user) => {
    try {
      const permissions = await prisma.permission.findMany({
        include: {
          rolePermissions: true,
        },
      });

      return NextResponse.json(
        {
          success: true,
          data: permissions,
        },
        { status: 200 }
      );
    } catch (error) {
      console.error('Error fetching permissions:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch permissions' },
        { status: 500 }
      );
    }
  });
}

// Get permissions for specific role
export async function POST(request: NextRequest) {
  return withRole(request, 'ADMIN', async (user) => {
    try {
      const body = await request.json();
      const { role } = body;

      if (typeof role !== 'string' || role.trim().length === 0) {
        return NextResponse.json(
          { success: false, error: 'Invalid role provided' },
          { status: 400 }
        );
      }

      const validRoles: Role[] = ['ADMIN', 'CUSTOMER', 'MODERATOR', 'VENDOR'];
      if (!validRoles.includes(role as Role)) {
        return NextResponse.json(
          { success: false, error: 'Invalid role provided' },
          { status: 400 }
        );
      }

      const rolePermissions = await prisma.rolePermission.findMany({
        where: { role: role as Role },
        include: { permission: true },
      });

      return NextResponse.json(
        {
          success: true,
          data: rolePermissions.map((rp) => ({
            permissionId: rp.permission.id,
            permissionName: rp.permission.name,
            description: rp.permission.description,
          })),
        },
        { status: 200 }
      );
    } catch (error) {
      console.error('Error fetching role permissions:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch role permissions' },
        { status: 500 }
      );
    }
  });
}
