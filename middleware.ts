import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Protected admin routes
  const protectedAdminRoutes = ['/admin/dashboard', '/admin/categories', '/admin/products', '/admin/orders', '/admin/profile'];
  
  // Protected user routes
  const protectedUserRoutes = ['/profile', '/user/'];

  // Check if the route is an admin route
  const isAdminRoute = protectedAdminRoutes.some(route => pathname.startsWith(route));
  
  // Check if the route is a protected user route
  const isProtectedRoute = protectedUserRoutes.some(route => pathname.startsWith(route));

  // Admin route protection
  if (isAdminRoute) {
    // Get admin session cookie
    const adminSessionCookie = request.cookies.get('admin-session');

    if (!adminSessionCookie) {
      // Redirect to admin login if not authenticated
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }

  // User route protection
  if (isProtectedRoute) {
    // Get customer session cookie
    const customerSessionCookie = request.cookies.get('customer-session');

    if (!customerSessionCookie) {
      // Redirect to login if not authenticated
      return NextResponse.redirect(new URL('/login/user', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/profile/:path*',
    '/user/:path*',
  ],
};
