"use client";

import { useEffect, useState } from "react";
import { GrPrevious, GrNext } from "react-icons/gr";
import ProductCard from "@/components/sections/ProductCard";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import { Product } from "@/app/generated/prisma/client";

export default function BestDeals({ products }: { products: Product[] }) {
  const [mounted, setMounted] = useState(false);
  const [shuffledProducts, setShuffledProducts] = useState<Product[]>([]);

  useEffect(() => {
    setMounted(true);

    // shuffle ONLY on client
    setShuffledProducts([...products].sort(() => Math.random() - 0.5));
  }, [products]);

  // prevent SSR / hydration mismatch
  if (!mounted) return null;

  return (
    <section className="w-full max-w-[1737px] mx-auto px-4">
      {/* Header */}
      <div className="mb-12 flex justify-between items-center">
        <h2 className="text-3xl lg:text-5xl font-bold">
          Today’s Best Deals
        </h2>
      </div>

      {/* Slider */}
      <div className="relative">
        <button className="swiper-button-prev-best hidden lg:flex absolute -left-6 top-1/2 -translate-y-1/2 bg-white p-6 shadow-xl z-10">
          <GrPrevious size={24} />
        </button>

        <button className="swiper-button-next-best hidden lg:flex absolute -right-6 top-1/2 -translate-y-1/2 bg-white p-6 shadow-xl z-10">
          <GrNext size={24} />
        </button>

        <Swiper
          modules={[Navigation]}
          navigation={{
            nextEl: ".swiper-button-next-best",
            prevEl: ".swiper-button-prev-best",
          }}
          slidesPerView="auto"
          centeredSlides
          centeredSlidesBounds
          spaceBetween={24}
          watchOverflow
          className="pb-10"
        >
          {shuffledProducts.map((product) => (
            <SwiperSlide
              key={product.id}
              className="flex justify-center"
              style={{ width: "420px" }}
            >
              <ProductCard product={product} variant="best-deals" />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}
