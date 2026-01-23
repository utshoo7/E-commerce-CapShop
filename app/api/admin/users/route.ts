// app/api/admin/users/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { withRole } from '@/lib/auth-middleware';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  return withRole(request, 'ADMIN', async (user) => {
    try {
      const admins = await prisma.admin.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          isActive: true,
          isBlocked: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      return NextResponse.json(
        {
          success: true,
          data: admins,
        },
        { status: 200 }
      );
    } catch (error) {
      console.error('Error fetching admins:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch admins' },
        { status: 500 }
      );
    }
  });
}

export async function PATCH(request: NextRequest) {
  return withRole(request, 'ADMIN', async (user) => {
    try {
      const body = await request.json();
      const { userId, isActive, isBlocked } = body;

      if (!userId) {
        return NextResponse.json(
          { success: false, error: 'userId is required' },
          { status: 400 }
        );
      }

      const updatedAdmin = await prisma.admin.update({
        where: { id: userId },
        data: {
          ...(typeof isActive === 'boolean' && { isActive }),
          ...(typeof isBlocked === 'boolean' && { isBlocked }),
        },
        select: {
          id: true,
          name: true,
          email: true,
          isActive: true,
          isBlocked: true,
        },
      });

      return NextResponse.json(
        {
          success: true,
          data: updatedAdmin,
        },
        { status: 200 }
      );
    } catch (error) {
      console.error('Error updating admin:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to update admin' },
        { status: 500 }
      );
    }
  });
}
