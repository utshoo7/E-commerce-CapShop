'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import ProductCard from '@/components/sections/ProductCard';
import { Product } from '@/app/generated/prisma/client';

export default function CategoryPage() {
  const params = useParams();
  const categoryId = params.id;
  const [products, setProducts] = useState<Product[]>([]);
  const [categoryName, setCategoryName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCategoryProducts = async () => {
      try {
        if (!categoryId) {
          setError('Invalid category');
          return;
        }

        const response = await fetch(`/api/products?categoryId=${categoryId}`);
        if (!response.ok) {
          throw new Error('Failed to fetch products');
        }

        const data = await response.json();
        setProducts(data.products || []);
        setCategoryName(data.categoryName || '');
      } catch (err) {
        console.error('Error fetching category products:', err);
        setError('Failed to load products');
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryProducts();
  }, [categoryId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg text-gray-500">Loading products...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-10">
        <div className="mb-12">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-2">
            {categoryName || 'Category Products'}
          </h1>
          <p className="text-gray-500">Browse our collection in this category</p>
        </div>

        {products.length === 0 ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <p className="text-lg text-gray-500">No products available in this category</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                variant="best-ShopOne" 
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
