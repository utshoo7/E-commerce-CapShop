'use client'

import { useEffect, useState } from "react";
import ProductCard from "@/components/sections/ProductCard";
import { Product } from "@/app/generated/prisma/client";
import Link from "next/link";
import { IoFilterOutline } from "react-icons/io5";

export default function CAPS() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [filterByAvailability, setFilterByAvailability] = useState(false);
  const [filterByPrice, setFilterByPrice] = useState(false);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(2000);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch('/api/products-all');
        if (response.ok) {
          const data = await response.json();
          const allProducts = data.products || [];
          setProducts(allProducts);
          setFilteredProducts(allProducts);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Apply filters whenever filter settings change
  useEffect(() => {
    let result = [...products];

    // Filter by availability
    if (filterByAvailability) {
      result = result.filter(product => product.stock > 0);
    }

    // Filter by price
    if (filterByPrice) {
      result = result.filter(product => product.price >= minPrice && product.price <= maxPrice);
    }

    setFilteredProducts(result);
  }, [products, filterByAvailability, filterByPrice, minPrice, maxPrice]);

  const handleResetFilters = () => {
    setFilterByAvailability(false);
    setFilterByPrice(false);
    setMinPrice(0);
    setMaxPrice(2000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-600">Loading products...</p>
      </div>
    );
  }

  return (
    <>
      <main>
        <section className="products-wrapper mt-15">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl font-bold mb-8 text-center text-black">
              ALL CAPS
            </h1>

            {products.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-600 mb-6">No products available yet.</p>
                <Link 
                  href="/" 
                  className="inline-block bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition"
                >
                  Back to Home
                </Link>
              </div>
            ) : (
              <>
                {/* Filter Button and Panel */}
                <div className="mb-8">
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white px-6 py-3 rounded-lg transition-colors duration-200"
                  >
                    <IoFilterOutline size={20} />
                    Filter
                  </button>

                  {/* Filter Panel */}
                  {showFilters && (
                    <div className="mt-6 p-6 bg-gray-50 border border-gray-200 rounded-lg">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Filter by Price */}
                        <div className="space-y-4">
                          <label className="flex items-center gap-3 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={filterByPrice}
                              onChange={(e) => setFilterByPrice(e.target.checked)}
                              className="w-5 h-5 cursor-pointer"
                            />
                            <span className="text-gray-900 font-semibold">
                              Filter by Price
                            </span>
                          </label>

                          {filterByPrice && (
                            <div className="pl-8 space-y-4">
                              <div>
                                <label className="block text-sm text-gray-600 mb-2">
                                  Min Price: ৳{minPrice}
                                </label>
                                <input
                                  type="range"
                                  min="0"
                                  max="2000"
                                  value={minPrice}
                                  onChange={(e) => setMinPrice(Number(e.target.value))}
                                  className="w-full cursor-pointer"
                                />
                              </div>

                              <div>
                                <label className="block text-sm text-gray-600 mb-2">
                                  Max Price: ৳{maxPrice}
                                </label>
                                <input
                                  type="range"
                                  min="0"
                                  max="2000"
                                  value={maxPrice}
                                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                                  className="w-full cursor-pointer"
                                />
                              </div>

                              <div className="pt-2 text-sm text-gray-700 bg-white p-3 rounded border border-gray-300">
                                <strong>Price Range:</strong> ৳{minPrice} - ৳{maxPrice}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Filter by Availability */}
                        <div className="space-y-4">
                          <label className="flex items-center gap-3 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={filterByAvailability}
                              onChange={(e) => setFilterByAvailability(e.target.checked)}
                              className="w-5 h-5 cursor-pointer"
                            />
                            <span className="text-gray-900 font-semibold">
                              In Stock Only
                            </span>
                          </label>
                          {filterByAvailability && (
                            <p className="text-sm text-gray-600 pl-8">
                              Showing only products with available stock
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Reset Filters Button */}
                      <div className="mt-6 flex gap-4">
                        <button
                          onClick={handleResetFilters}
                          className="px-6 py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-lg transition-colors duration-200"
                        >
                          Reset Filters
                        </button>
                        <button
                          onClick={() => setShowFilters(false)}
                          className="px-6 py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-lg transition-colors duration-200"
                        >
                          Close Filters
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Results Count */}
                  <div className="mt-4 text-gray-600">
                    Showing <strong>{filteredProducts.length}</strong> of <strong>{products.length}</strong> products
                  </div>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-gray-600 mb-6">No products match your filters.</p>
                    <button
                      onClick={handleResetFilters}
                      className="inline-block bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8">
                    {filteredProducts.map((product) => (
                      <Link 
                        key={product.id} 
                        href={`/products/${product.id}`}
                        className="block hover:shadow-lg transition-shadow"
                      >
                        <ProductCard 
                          product={product} 
                          variant="best-ShopOne" 
                        />
                      </Link>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
