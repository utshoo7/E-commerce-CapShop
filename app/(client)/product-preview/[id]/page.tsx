import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ProductImageCarousel } from '@/components/product-image-carousel';
import ProductPreviewClient from './ProductPreviewClient';

export default async function ProductPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const productId = Number(id);

  if (isNaN(productId)) {
    notFound();
  }

  const product = await prisma.product.findUnique({
    where: {
      id: productId,
    },
    include: {
      images: {
        orderBy: {
          order: 'asc'
        }
      }
    },
  });

  if (!product) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-gray-50 py-12">
      <div className="container max-w-4xl mx-auto px-4">
        {/* Back Button */}
        <div className="mb-8">
          <Link href="/profile">
            <Button variant="outline">← Back to Profile</Button>
          </Link>
        </div>

        {/* Product Preview Card */}
        <ProductPreviewClient product={product} />
      </div>
    </main>
  );
}
