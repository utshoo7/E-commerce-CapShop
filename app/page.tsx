import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import prisma from '@/lib/prisma';
import HomeContent from '@/components/HomeContent';
import { verifySession } from '@/lib/auth-middleware';
import { NextRequest } from 'next/server';

export default async function Home() {
  // Create a mock NextRequest to verify session
  const headersList = await headers();
  const mockRequest = {
    cookies: {
      get: (name: string) => {
        const cookieHeader = headersList.get('cookie');
        if (!cookieHeader) return undefined;
        
        const cookies = cookieHeader.split(';').map(c => c.trim());
        const found = cookies.find(c => c.startsWith(`${name}=`));
        if (!found) return undefined;
        
        return {
          name,
          value: found.split('=')[1]
        };
      }
    }
  } as any;

  // Get session to check if user is admin
  const user = await verifySession(mockRequest);

  // Redirect admin users to admin dashboard
  if (user?.role === 'ADMIN') {
    redirect('/admin/dashboard');
  }

  // Fetch products and categories for regular users and guests
  const products = await prisma.product.findMany();
  const categories = await prisma.category.findMany();

  return <HomeContent products={products} categories={categories} />;
}
