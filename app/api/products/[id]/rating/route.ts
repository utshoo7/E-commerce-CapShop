import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const productId = parseInt(id);

    if (isNaN(productId)) {
      return NextResponse.json(
        { error: 'Invalid product ID' },
        { status: 400 }
      );
    }

    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    // Get all reviews for this product
    const reviews = await prisma.review.findMany({
      where: {
        productId: productId,
      },
      select: {
        rating: true,
      },
    });

    if (reviews.length === 0) {
      return NextResponse.json({
        averageRating: null,
        totalReviews: 0,
        message: 'No Reviews Yet',
      });
    }

    // Calculate average rating
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    const averageRating = (sum / reviews.length).toFixed(1);

    return NextResponse.json({
      averageRating: parseFloat(averageRating),
      totalReviews: reviews.length,
    });
  } catch (error) {
    console.error('Error fetching product rating:', error);
    return NextResponse.json(
      { error: 'Failed to fetch product rating' },
      { status: 500 }
    );
  }
}
