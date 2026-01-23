import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ProductImageCarousel } from '@/components/product-image-carousel';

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
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Images Section */}
            <div className="flex items-center justify-center">
              {product.images && product.images.length > 0 ? (
                <ProductImageCarousel 
                  images={product.images.map(img => img.imageUrl)} 
                  productName={product.name}
                />
              ) : (
                <div className="w-full flex items-center justify-center bg-gray-100 rounded-lg" style={{ minHeight: '400px' }}>
                  <Image
                    src={product.image || '/placeholder.png'}
                    alt={product.name}
                    width={500}
                    height={500}
                    className="w-full h-auto object-cover rounded-lg"
                  />
                </div>
              )}
            </div>

            {/* Price Section */}
            <div className="flex flex-col justify-center space-y-6">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                  {product.name}
                </h1>
              </div>

              {/* Price */}
              <div className="space-y-2">
                <p className="text-sm text-gray-600 font-medium">Price</p>
                <p className="text-5xl font-bold text-gray-900">
                  ৳{product.price.toLocaleString()}
                </p>
              </div>

              {/* Stock Status */}
              <div className="space-y-2">
                <p className="text-sm text-gray-600 font-medium">Availability</p>
                <div>
                  {product.stock > 0 ? (
                    <span className="inline-block bg-green-100 text-green-800 px-4 py-2 rounded-full font-semibold">
                      ✓ In Stock ({product.stock} available)
                    </span>
                  ) : (
                    <span className="inline-block bg-red-100 text-red-800 px-4 py-2 rounded-full font-semibold">
                      ✗ Out of Stock
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4">
                <Link href={`/products/${product.id}`} className="flex-1">
                  <Button className="w-full" size="lg">
                    View Full Details
                  </Button>
                </Link>
                <Link href="/profile">
                  <Button variant="outline" size="lg">
                    Back
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
