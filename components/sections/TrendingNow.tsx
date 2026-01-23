'use client';

import { useMemo, useEffect, useState } from 'react';
import Link from 'next/link';
import { RiArrowRightUpLine } from 'react-icons/ri';
import { Product } from '@/app/generated/prisma/client';
import ProductCard from '@/components/sections/ProductCard';

interface TrendingNowProps {
  products?: Product[];
}

export default function TrendingNow({ products = [] }: TrendingNowProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Get 4 random products (1 row) - changes on every render
  const randomProducts = useMemo(() => {
    if (products.length === 0) return [];
    const shuffled = [...products].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 4);
  }, [products, mounted]);

  if (!mounted) return null;

  return (
    <section className="w-full max-w-[1737px] mx-auto px-4 sm:px-6 lg:px-4">
      {/* Section Header */}
      <div className="mb-8 sm:mb-10 md:mb-12 lg:mb-14 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900">
          Trending Now
        </h2>
        <div className="all-products underline">
          <Link href="/ShopOne" className="text-xs sm:text-sm font-extrabold tracking-wide uppercase text-gray-900 hover:text-gray-700 transition-colors duration-200 flex items-center group">
            See All Product
            <RiArrowRightUpLine size={20}/>
          </Link>
        </div>  
      </div>

      {/* Grid - 1 row only (3 products) */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {randomProducts.length > 0 && randomProducts.map((product: Product) => (
          <ProductCard key={product.id} product={product} variant="best-ShopOne" />
        ))}
      </div>
    </section>
  );
}
