import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const categoryId = searchParams.get('categoryId');

    if (!categoryId) {
      return NextResponse.json(
        { error: 'Category ID is required' },
        { status: 400 }
      );
    }

    const categoryIdNumber = parseInt(categoryId);

    // Fetch category
    const category = await prisma.category.findUnique({
      where: { id: categoryIdNumber },
    });

    if (!category) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
    }

    // Fetch products for this category
    const products = await prisma.product.findMany({
      where: { categoryId: categoryIdNumber },
      orderBy: { id: 'desc' },
    });

    return NextResponse.json({
      categoryName: category.name,
      products: products,
      success: true,
    });
  } catch (error) {
    console.error('Error fetching products by category:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}
