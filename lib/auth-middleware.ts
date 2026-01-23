// lib/auth-middleware.ts
import { NextRequest, NextResponse } from 'next/server';
import prisma from './prisma';

export type Role = 'CUSTOMER' | 'MODERATOR' | 'VENDOR' | 'ADMIN';

export type AuthenticatedUser = {
  id: string;
  email: string;
  role: Role;
  isActive: boolean;
  isBlocked: boolean;
};

export interface AuthenticatedRequest extends NextRequest {
  user?: AuthenticatedUser;
}

// Verify session and get user from cookies
export async function verifySession(request: NextRequest): Promise<AuthenticatedUser | null> {
  try {
    // Check for admin session
    const adminSessionToken = request.cookies.get('admin-session')?.value;
    if (adminSessionToken) {
      try {
        const sessionData = JSON.parse(
          Buffer.from(adminSessionToken, 'base64').toString('utf-8')
        );
        
        if (sessionData.type === 'admin' && sessionData.adminId && sessionData.email) {
          // Verify admin still exists and is active
          const admin = await prisma.admin.findUnique({
            where: { id: sessionData.adminId },
          });

          if (admin && admin.isActive && !admin.isBlocked) {
            return {
              id: admin.id,
              email: admin.email,
              role: 'ADMIN',
              isActive: admin.isActive,
              isBlocked: admin.isBlocked,
            };
          }
        }
      } catch (e) {
        // Invalid admin session, continue to check customer
      }
    }

    // Check for customer session
    const customerSessionToken = request.cookies.get('customer-session')?.value;
    if (customerSessionToken) {
      try {
        const sessionData = JSON.parse(
          Buffer.from(customerSessionToken, 'base64').toString('utf-8')
        );

        if (sessionData.type === 'customer' && sessionData.customerId && sessionData.email) {
          // Verify customer still exists and is active
          const customer = await prisma.customer.findUnique({
            where: { id: sessionData.customerId },
          });

          if (customer && customer.isActive && !customer.isBlocked) {
            return {
              id: customer.id,
              email: customer.email,
              role: 'CUSTOMER',
              isActive: customer.isActive,
              isBlocked: customer.isBlocked,
            };
          }
        }
      } catch (e) {
        // Invalid customer session
      }
    }

    return null;
  } catch (error) {
    console.error('Session verification error:', error);
    return null;
  }
}

// Check if user has role
export function hasRole(userRole: Role, requiredRole: Role | Role[]): boolean {
  const requiredRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
  return requiredRoles.includes(userRole);
}

// Role hierarchy checker (user role must be >= required role)
export function isRoleHigherOrEqual(userRole: Role, minRequiredRole: Role): boolean {
  const roleHierarchy = { CUSTOMER: 1, MODERATOR: 2, VENDOR: 3, ADMIN: 4 };
  return roleHierarchy[userRole] >= roleHierarchy[minRequiredRole];
}

// Middleware to check authentication
export async function withAuth(
  request: NextRequest,
  handler: (user: AuthenticatedUser) => Promise<NextResponse>
): Promise<NextResponse> {
  const user = await verifySession(request);

  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized - No valid session' },
      { status: 401 }
    );
  }

  if (!user.isActive) {
    return NextResponse.json(
      { error: 'Unauthorized - Account is inactive' },
      { status: 403 }
    );
  }

  if (user.isBlocked) {
    return NextResponse.json(
      { error: 'Forbidden - Account is blocked' },
      { status: 403 }
    );
  }

  (request as AuthenticatedRequest).user = user;
  return handler(user);
}

// Middleware to check role
export async function withRole(
  request: NextRequest,
  requiredRole: Role | Role[],
  handler: (user: AuthenticatedUser) => Promise<NextResponse>
): Promise<NextResponse> {
  const user = await verifySession(request);

  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized - No valid session' },
      { status: 401 }
    );
  }

  if (!user.isActive || user.isBlocked) {
    return NextResponse.json(
      { error: 'Forbidden - Account is inactive or blocked' },
      { status: 403 }
    );
  }

  if (!hasRole(user.role, requiredRole)) {
    return NextResponse.json(
      { error: 'Forbidden - Insufficient permissions' },
      { status: 403 }
    );
  }

  (request as AuthenticatedRequest).user = user;
  return handler(user);
}

// Middleware to check minimum role level
export async function withMinRole(
  request: NextRequest,
  minRole: Role,
  handler: (user: AuthenticatedUser) => Promise<NextResponse>
): Promise<NextResponse> {
  const user = await verifySession(request);

  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized - No valid session' },
      { status: 401 }
    );
  }

  if (!user.isActive || user.isBlocked) {
    return NextResponse.json(
      { error: 'Forbidden - Account is inactive or blocked' },
      { status: 403 }
    );
  }

  if (!isRoleHigherOrEqual(user.role, minRole)) {
    return NextResponse.json(
      { error: 'Forbidden - Insufficient role level' },
      { status: 403 }
    );
  }

  (request as AuthenticatedRequest).user = user;
  return handler(user);
}
