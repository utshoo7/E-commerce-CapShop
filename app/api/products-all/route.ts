import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    // Fetch all products with their categories
    const products = await prisma.product.findMany({
      include: {
        category: true,
      },
      orderBy: { id: 'desc' },
    });

    // Create a map of category IDs to category names
    const categories = await prisma.category.findMany();
    const categoryMap = Object.fromEntries(
      categories.map((cat) => [cat.id, cat.name])
    );

    return NextResponse.json({
      products: products,
      categoryMap: categoryMap,
      success: true,
    });
  } catch (error) {
    console.error('Error fetching all products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}
