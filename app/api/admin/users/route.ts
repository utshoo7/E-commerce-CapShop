// app/api/admin/users/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { withRole } from '@/lib/auth-middleware';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  return withRole(request, 'ADMIN', async (user) => {
    try {
      const users = await prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
          isBlocked: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      return NextResponse.json(
        {
          success: true,
          data: users,
        },
        { status: 200 }
      );
    } catch (error) {
      console.error('Error fetching users:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch users' },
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

      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          ...(typeof isActive === 'boolean' && { isActive }),
          ...(typeof isBlocked === 'boolean' && { isBlocked }),
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
          isBlocked: true,
        },
      });

      return NextResponse.json(
        {
          success: true,
          data: updatedUser,
        },
        { status: 200 }
      );
    } catch (error) {
      console.error('Error updating user:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to update user' },
        { status: 500 }
      );
    }
  });
}
