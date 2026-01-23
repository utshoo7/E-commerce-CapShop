// app/api/search/route.ts
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q')?.trim() ?? '';

    // Minimum length check - prevents useless database queries
    if (!q || q.length < 1) {
      return NextResponse.json([]);
    }

    const products = await prisma.product.findMany({
      where: {
        OR: [
          {
            name: {
              contains: q,
              mode: 'insensitive', // case-insensitive (very important for UX)
            },
          },
          {
            description: {
              contains: q,
              mode: 'insensitive',
            },
          },
        ],
      },

      // Only select fields you actually need in the search dropdown
      select: {
        id: true,
        name: true,
        price: true,
        description: true,     // useful for showing a short preview/snippet
        image: true,           // main product image
        categoryId: true,      // optional - if you want to show category later
      },

      // Limit number of results (important for performance + clean UI)
      take: 10,

      // Nice default ordering
      orderBy: {
        name: 'asc',
      },
    });

    return NextResponse.json(products);
  } catch (error) {
    console.error('[SEARCH_API_ERROR]', error);
    
    // In production you might want to hide detailed error
    return NextResponse.json(
      { error: 'Failed to search products' },
      { status: 500 }
    );
  }
}