'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ProductImageCarousel } from '@/components/product-image-carousel';
import { AiFillStar as Star } from 'react-icons/ai';
import { useState, useEffect } from 'react';
import { Product } from '@/app/generated/prisma/client';

export default function ProductPreviewClient({ 
  product 
}: { 
  product: Product & { images?: Array<{ id: number; imageUrl: string; order: number }> }
}) {
  const [productRating, setProductRating] = useState<number | null>(null);
  const [ratingLabel, setRatingLabel] = useState<string>("Loading...");

  useEffect(() => {
    const fetchProductRating = async () => {
      try {
        const response = await fetch(`/api/products/${product.id}/rating`);
        const data = await response.json();
        
        if (data.averageRating !== null) {
          setProductRating(data.averageRating);
          setRatingLabel(`(${data.averageRating}) - ${data.totalReviews} ${data.totalReviews === 1 ? 'review' : 'reviews'}`);
        } else {
          setProductRating(null);
          setRatingLabel("No Reviews Yet");
        }
      } catch (error) {
        console.error("Error fetching rating:", error);
        setRatingLabel("No Reviews Yet");
      }
    };

    fetchProductRating();
  }, [product.id]);

  return (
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
            
            {/* Rating Section */}
            <div className="flex items-center gap-2 mt-2">
              {productRating !== null && (
                <>
                  {Array(Math.floor(productRating))
                    .fill(null)
                    .map((_, i) => (
                      <Star
                        key={i}
                        size={20}
                        className="fill-yellow-400 text-yellow-400"
                      />
                    ))}
                  {productRating % 1 >= 0.5 && (
                    <Star
                      size={20}
                      className="fill-yellow-400 text-yellow-400 opacity-50"
                    />
                  )}
                </>
              )}
              <span className="text-sm text-gray-600">{ratingLabel}</span>
            </div>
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
  );
}
