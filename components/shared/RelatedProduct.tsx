"use client";

import Image from "next/image";
import Link from "next/link";
import { IoCartOutline } from "react-icons/io5";
import { BiSolidOffer } from "react-icons/bi";
import { GrPrevious, GrNext } from "react-icons/gr";
import { useRouter } from "next/navigation";
import { useAppDispatch } from "@/store/hooks";
import { addToCart } from "@/store/cartSlice";

// Swiper
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";

interface RelatedProductProps {
  products: Array<{
    id: number;
    name: string;
    price: number;
    image: string;
    stock: number;
    description?: string;
    categoryId?: number;
  }>;
}

export default function RelatedProduct({ products = [] }: RelatedProductProps) {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const handleAddToCart = (product: any) => {
    dispatch(addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      description: product.description || product.name,
      categoryId: product.categoryId || 0,
      stock: product.stock
    }));
  };

  return (
    <section className="RelatedProduct-wrappervpx-4 sm:px-6 lg:px-4 py-10">
      <div className="container mx-auto">
        <h1 className="text-2xl md:text-5xl text-center font-bold mb-10">
        You May Also Like
        </h1>
        
        {products.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-gray-500 text-lg">No related products available</p>
          </div>
        ) : (
        <div className="relative">

          {/* Navigation Buttons */}
          <button className="swiper-button-prev-related hidden lg:flex absolute -left-6 top-[40%] -translate-y-1/2 bg-white p-3 shadow-xl border border-gray-100 z-10">
            <GrPrevious size={24}/>
          </button>

          <button className="swiper-button-next-related hidden lg:flex absolute -right-6 top-[40%] -translate-y-1/2 bg-white p-3 shadow-xl border border-gray-100 z-10">
            <GrNext size={24} />
          </button>

          <Swiper
            modules={[Navigation]}
            navigation={{
              nextEl: ".swiper-button-next-related",
              prevEl: ".swiper-button-prev-related",
            }}
            spaceBetween={0}
            breakpoints={{
              0: { slidesPerView: 1 },
              640: { slidesPerView: 2 },
              1024: { slidesPerView: 3 },
              1280: { slidesPerView: 4 },
            }}
            className="pb-10"
          >
            {products.map((product) => (
              <SwiperSlide key={product.id}>
                <Link href={`/products/${product.id}`} className="group pb-4 sm:pb-6 lg:pb-10 block">
                  <div className="relative overflow-hidden">

                    {/* Badge */}
                    {product.stock > 0 ? (
                      <span className="absolute top-3 left-3 bg-green-500 text-white text-xs font-semibold px-3 py-1.5 tracking-wider z-10">
                        {product.stock} in stock
                      </span>
                    ) : (
                      <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-semibold px-3 py-1.5 tracking-wider z-10">
                        Out of Stock
                      </span>
                    )}

                    {/* Product Image */}
                    <Image
                      src={product.image}
                      alt={product.name}
                      width={400}
                      height={400}
                      className="w-full h-100 object-cover transition-transform duration-500 group-hover:scale-110"
                    />

                    {/* Hover Overlay */}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      {product.stock > 0 ? (
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            handleAddToCart(product);
                          }}
                          className="bg-white text-black px-5 py-2.5 sm:px-6 sm:py-3 flex items-center space-x-2 hover:bg-gray-100 transition-colors text-sm sm:text-base font-semibold shadow-lg"
                        >
                          <IoCartOutline />
                          <span>ADD TO CART</span>
                        </button>
                      ) : (
                        <div className="bg-red-600 text-white px-5 py-2.5 sm:px-6 sm:py-3 text-sm sm:text-base font-semibold shadow-lg">
                          OUT OF STOCK
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Product Info */}
                  <div className="mt-4">
                    <h3 className="text-sm font-bold text-gray-900">{product.name}</h3>

                    <div className="flex flex-wrap items-baseline space-x-2 mt-1">
                      <p className="text-base font-bold text-gray-900">
                        ৳{product.price}
                      </p>
                    </div>
                  </div>
                </Link>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
        )}
      </div>
    </section>
  );
}
