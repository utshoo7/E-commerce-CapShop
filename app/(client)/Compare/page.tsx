"use client";

import Image from "next/image";
import { AiFillStar as Star, AiOutlineClose } from "react-icons/ai";
import { useState, useEffect, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { removeFromCompare, clearCompare, addToCompare } from "@/store/compareSlice";
import { addToCart } from "@/store/cartSlice";
import Link from "next/link";
import { Toaster, toast } from "sonner";

// ======================
// TYPES
// ======================
export interface CompareProduct {
  id: number;
  title: string;
  price: number;
  oldPrice?: number;
  stock: string;
  rating?: number | null;
  ratingLabel?: string;
  fabric?: string;
  colors?: string[];
  weight?: string;
  brand?: string;
  image: string;
  categoryId?: number;
  categoryName?: string;
}

// ======================
// MAIN COMPONENT
// ======================
export default function Compare() {
  const maxProducts = 4;

  const dispatch = useAppDispatch();
  const cartItems = useAppSelector((state) => state.cart.items);
  const compareItemsFromRedux = useAppSelector((state) => state.compare.items);

  const [loading, setLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [showAddProductsDropdown, setShowAddProductsDropdown] = useState(false);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [productRatings, setProductRatings] = useState<Record<number, { rating: number | null; label: string }>>({});
  const [categoryNames, setCategoryNames] = useState<Record<number, string>>({});

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;
    
    const fetchAllProducts = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/products-all');
        if (response.ok) {
          const data = await response.json();
          // The API returns { products, categoryMap, success }
          setAllProducts(data.products || []);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllProducts();
  }, [isMounted]);

  // Fetch ratings for compared products
  useEffect(() => {
    const fetchRatings = async () => {
      const ratings: Record<number, { rating: number | null; label: string }> = {};
      
      for (const item of compareItemsFromRedux) {
        try {
          const response = await fetch(`/api/products/${item.id}/rating`);
          const data = await response.json();
          
          if (data.averageRating !== null) {
            ratings[item.id] = {
              rating: data.averageRating,
              label: `(${data.averageRating}) - ${data.totalReviews} ${data.totalReviews === 1 ? 'review' : 'reviews'}`,
            };
          } else {
            ratings[item.id] = {
              rating: null,
              label: 'No Reviews Yet',
            };
          }
        } catch (error) {
          console.error(`Error fetching rating for product ${item.id}:`, error);
          ratings[item.id] = {
            rating: null,
            label: 'No Reviews Yet',
          };
        }
      }
      
      setProductRatings(ratings);
    };

    if (compareItemsFromRedux.length > 0) {
      fetchRatings();
    }
  }, [compareItemsFromRedux]);

  // Fetch category names for compared products
  useEffect(() => {
    const fetchCategoryNames = async () => {
      const categories: Record<number, string> = {};
      
      for (const item of compareItemsFromRedux) {
        if (item.categoryId) {
          try {
            const response = await fetch(`/api/categories/${item.categoryId}`);
            if (response.ok) {
              const data = await response.json();
              categories[item.categoryId] = data.name || 'Category';
            }
          } catch (error) {
            console.error(`Error fetching category for ID ${item.categoryId}:`, error);
          }
        }
      }
      
      setCategoryNames(categories);
    };

    if (compareItemsFromRedux.length > 0) {
      fetchCategoryNames();
    }
  }, [compareItemsFromRedux]);

  // Convert Redux compare items to CompareProduct format
  const comparedProducts: CompareProduct[] = compareItemsFromRedux.map((item) => ({
    id: item.id,
    title: item.name,
    price: item.price,
    oldPrice: item.oldPrice,
    stock: item.stock || 'In stock',
    rating: productRatings[item.id]?.rating,
    ratingLabel: productRatings[item.id]?.label || 'Loading...',
    fabric: item.fabric || 'Premium Cotton',
    colors: item.colors || ['Black', 'White', 'Blue'],
    weight: item.weight || '200g',
    brand: item.brand || 'Premium Brand',
    image: item.image || '/assets/image/placeholder.png',
    categoryId: item.categoryId,
    categoryName: categoryNames[item.categoryId || 0] || item.categoryName,
  }));

  const handleRemoveProduct = (id: number) => {
    dispatch(removeFromCompare(id));
  };

  const handleClearAll = () => {
    dispatch(clearCompare());
  };

  const handleAddToCart = (product: CompareProduct) => {
    dispatch(addToCart({
      id: product.id,
      name: product.title,
      price: product.price,
      image: product.image,
      description: product.title,
      categoryId: product.categoryId || 0,
      stock: 0
    } as any));

    toast.success(`${product.title} added to cart!`, {
      description: `৳${product.price}`,
      duration: 3000,
    });
  };

  const handleAddProductToCompare = (product: any) => {
    const isAlreadyInCompare = compareItemsFromRedux.some((item) => item.id === product.id);
    
    if (isAlreadyInCompare) {
      toast.error(`${product.title || product.name} is already in compare!`, {
        duration: 3000,
      });
    } else if (compareItemsFromRedux.length >= maxProducts) {
      toast.error(`You can only compare up to ${maxProducts} products at a time!`, {
        duration: 3000,
      });
    } else {
      dispatch(addToCompare({
        id: product.id,
        name: product.title || product.name,
        price: product.price,
        image: product.image || product.images?.[0] || undefined,
        stock: product.stock ? 'In stock' : 'Out of stock',
        rating: product.rating,
        fabric: product.fabric,
        colors: product.colors,
        weight: product.weight,
        brand: product.brand,
        categoryId: product.categoryId || product.category?.id,
        categoryName: product.category?.name || product.categoryName || 'Category',
      }));
      // Removed toast.success here - no no when adding from compare page
    }
    setShowAddProductsDropdown(false);
  };

  const labels = ["Price", "Availability", "Rating", "Fabric", "Color", "Weight", "Brand", "Category"];

  if (!isMounted) {
    return null;
  }

  return (
    <div className="bg-white text-gray-900 py-8 md:py-15">
      <Toaster position="top-right" richColors />
      <div className="container mx-auto px-5">
        {comparedProducts.length > 0 && (
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">Compare Products</h2>
            <button
              onClick={handleClearAll}
              className="text-sm px-6 py-2 rounded-full border-2 border-red-500 text-red-600 hover:bg-red-50 hover:border-red-700 hover:text-red-700 transition-all duration-300 font-semibold shadow-md hover:shadow-lg"
            >
              Clear All
            </button>
          </div>
        )}

        {loading && (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading products...</p>
          </div>
        )}

        <div className="mb-4 text-right">
          <span className="text-sm text-gray-600 font-medium">
            Available: {allProducts.length} products | Cart: {cartItems.reduce((sum, item) => sum + item.quantity, 0)} items
          </span>
        </div>

        <div
          className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-${
            comparedProducts.length + (comparedProducts.length < maxProducts ? 2 : 1)
          } gap-0`}
        >
          {/* LEFT LABEL COLUMN */}
          <div className="border border-slate-200 bg-white sticky top-0 z-10">
            <div className="p-10 pt-16">
              <div className="h-[300px] flex items-center justify-center">
              </div>
              <h3 className="mt-4 text-center text-sm font-semibold">Product</h3>
            </div>
            <div className="border-t border-slate-200 flex flex-col">
              {labels.map((label) => (
                <div
                  key={label}
                  className="row-height border-b border-slate-200 flex items-center pl-6 text-sm font-medium text-gray-600 min-h-12"
                >
                  {label}
                </div>
              ))}
            </div>
          </div>

          {/* COMPARED PRODUCTS */}
          {comparedProducts.map((product) => (
            <div key={product.id} className="border border-slate-200 bg-white relative">
              <button
                onClick={() => handleRemoveProduct(product.id)}
                className="absolute top-4 right-4 z-20 bg-white rounded-full p-1.5 shadow hover:bg-gray-100"
                aria-label="Remove from comparison"
              >
                <AiOutlineClose size={18} className="text-gray-600" />
              </button>

              <div className="p-10 pt-16">
                <div className="h-[300px] flex items-center justify-center">
                  <Image
                    src={product.image}
                    width={400}
                    height={400}
                    alt={product.title}
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <h3 className="mt-4 text-center text-sm font-semibold">{product.title}</h3>
              </div>

              <div className="border-t border-slate-200 flex flex-col">
                {/* Price in Taka */}
                <div className="row-height border-b border-slate-200 flex items-center gap-3 pl-6 min-h-12">
                  <span className="line-through text-gray-400 text-sm">৳{product.oldPrice}</span>
                  <span className="text-xl font-bold text-green-600">৳{product.price}</span>
                </div>

                <div className="row-height border-b border-slate-200 flex items-center pl-6 text-sm min-h-12">
                  {product.stock}
                </div>

                <div className="row-height border-b border-slate-200 flex items-center gap-1 pl-6 min-h-12">
                  {product.rating !== null && product.rating !== undefined && (
                    <>
                      {Array(Math.floor(product.rating))
                        .fill(null)
                        .map((_, i) => (
                          <Star key={i} size={18} className="fill-yellow-400 text-yellow-400" />
                        ))}
                      {product.rating % 1 >= 0.5 && (
                        <Star size={18} className="fill-yellow-400 text-yellow-400 opacity-50" />
                      )}
                      <span className="text-gray-600">{product.ratingLabel}</span>
                    </>
                  )}
                  {(product.rating === null || product.rating === undefined) && (
                    <span className="text-gray-600">{product.ratingLabel}</span>
                  )}
                </div>

                <div className="row-height border-b border-slate-200 flex items-center pl-6 text-sm min-h-12">
                  {product.fabric || 'N/A'}
                </div>

                <div className="row-height border-b border-slate-200 flex items-center pl-6 text-sm min-h-12">
                  {product.colors?.join(", ") || 'N/A'}
                </div>

                <div className="row-height border-b border-slate-200 flex items-center pl-6 text-sm min-h-12">
                  {product.weight}
                </div>

                <div className="row-height border-b border-slate-200 flex items-center pl-6 text-sm min-h-12">
                  {product.brand}
                </div>

                <div className="row-height border-b border-slate-200 flex items-center pl-6 text-sm whitespace-nowrap min-h-12">
                  {product.categoryId ? (
                    <Link href={`/category/${product.categoryId}`} className="text-blue-600 hover:text-blue-800 underline font-medium">
                      {product.categoryName || 'View Category'}
                    </Link>
                  ) : (
                    <span className="text-gray-500">Category not available</span>
                  )}
                </div>

                {/* ADD TO CART */}
                <div className="row-height flex justify-center py-4">
                  <button
                    onClick={() => handleAddToCart(product)}
                    className="relative group overflow-hidden px-12 py-4 text-sm font-bold text-white rounded-full transition-all duration-300 shadow-lg hover:shadow-2xl hover:scale-105 active:scale-95"
                  >
                    {/* Animated gradient background */}
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 bg-size-200 group-hover:animate-gradient-shift"></div>
                    
                    {/* Glow effect */}
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-lg bg-gradient-to-r from-indigo-500 to-purple-500"></div>
                    
                    {/* Border glow */}
                    <div className="absolute inset-0 rounded-full border-2 border-indigo-400 opacity-0 group-hover:opacity-100 group-hover:animate-pulse"></div>
                    
                    {/* Text and icon container */}
                    <div className="relative flex items-center justify-center gap-2">
                      <span>ADD TO CART</span>
                      <svg 
                        className="w-4 h-4 transform group-hover:translate-x-1 transition-transform duration-300" 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </div>
                    
                    {/* Ripple effect on click */}
                    <style>{`
                      @keyframes gradient-shift {
                        0%, 100% {
                          background-position: 0% center;
                        }
                        50% {
                          background-position: 100% center;
                        }
                      }
                      
                      .bg-size-200 {
                        background-size: 200% 200%;
                      }
                      
                      .group-hover\\:animate-gradient-shift {
                        animation: gradient-shift 3s ease infinite;
                      }
                    `}</style>
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* ADD MORE CARD */}
          {comparedProducts.length < maxProducts && (
            <div className="border border-dashed border-slate-300 bg-gray-50">
              <div className="h-[415px] flex flex-col items-center justify-center gap-6 p-8 relative">
                <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center text-7xl text-gray-400 shadow-xl">
                  +
                </div>
                <p className="text-lg text-gray-700 font-medium">Add Product to Compare</p>
                
                {/* Futuristic Dropdown Button */}
                <div className="relative w-full max-w-xs">
                  <button
                    onClick={() => setShowAddProductsDropdown(!showAddProductsDropdown)}
                    className="relative group overflow-hidden w-full px-8 py-3 text-sm font-bold text-white rounded-full transition-all duration-300 shadow-lg hover:shadow-2xl hover:scale-105 active:scale-95"
                  >
                    {/* Animated gradient background */}
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 bg-size-200 group-hover:animate-gradient-shift"></div>
                    
                    {/* Glow effect */}
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-lg bg-gradient-to-r from-indigo-500 to-purple-500"></div>
                    
                    {/* Border glow */}
                    <div className="absolute inset-0 rounded-full border-2 border-indigo-400 opacity-0 group-hover:opacity-100 group-hover:animate-pulse"></div>
                    
                    {/* Text and icon container */}
                    <div className="relative flex items-center justify-center gap-2">
                      <span>Add Products</span>
                      <svg 
                        className={`w-4 h-4 transform transition-transform duration-300 ${showAddProductsDropdown ? 'rotate-180' : ''}`} 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                      </svg>
                    </div>
                  </button>

                  {/* Dropdown Menu */}
                  {showAddProductsDropdown && allProducts.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-3 bg-white border-2 border-indigo-300 rounded-2xl shadow-2xl z-50 max-h-96 overflow-y-auto">
                      {allProducts.map((product) => {
                        const isInCompare = compareItemsFromRedux.some((comp) => comp.id === product.id);
                        const isMaxed = compareItemsFromRedux.length >= maxProducts;
                        return (
                          <button
                            key={product.id}
                            onClick={() => handleAddProductToCompare(product)}
                            disabled={isInCompare || (isMaxed && !isInCompare)}
                            className={`w-full px-6 py-3 flex justify-between items-center border-b border-indigo-100 last:border-b-0 transition-all duration-200 ${
                              isInCompare || (isMaxed && !isInCompare)
                                ? 'opacity-50 cursor-not-allowed bg-gray-50'
                                : 'hover:bg-indigo-50 cursor-pointer'
                            }`}
                          >
                            <span className="text-sm font-semibold text-gray-900 text-left flex-1">{product.title || product.name}</span>
                            <span className="text-sm font-bold text-indigo-600">৳{product.price}</span>
                            {isInCompare && <span className="text-xs text-green-600 ml-2">✓ Added</span>}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* No products message */}
                  {showAddProductsDropdown && allProducts.length === 0 && !loading && (
                    <div className="absolute top-full left-0 right-0 mt-3 bg-white border-2 border-indigo-300 rounded-2xl shadow-2xl z-50 p-4 text-center">
                      <p className="text-sm text-gray-600">No products available</p>
                    </div>
                  )}

                  {/* Loading message */}
                  {showAddProductsDropdown && loading && (
                    <div className="absolute top-full left-0 right-0 mt-3 bg-white border-2 border-indigo-300 rounded-2xl shadow-2xl z-50 p-4 text-center">
                      <p className="text-sm text-gray-600">Loading products...</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t border-slate-200">
                {labels.map((_, i) => (
                  <div key={i} className="row-height border-b border-slate-200" />
                ))}
                <div className="row-height" />
              </div>
            </div>
          )}

          {/* EMPTY STATE - MOVED OUTSIDE GRID */}
          {comparedProducts.length === 0 && !loading && (
            <div className="text-center py-16">
              <h3 className="text-2xl font-semibold text-gray-700 mb-4">No products to compare yet</h3>
              <p className="text-gray-600 mb-6">Select products from your cart to compare them side by side.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}