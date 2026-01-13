"use client";

import Image from "next/image";
import { AiFillStar as Star, AiOutlineClose } from "react-icons/ai";
import { useState, useEffect } from "react";

// ======================
// TYPES
// ======================
export interface CompareProduct {
  id: number;
  title: string;
  price: number;
  oldPrice: number;
  stock: string;
  rating: number;
  fabric: string;
  colors: string[];
  weight: string;
  brand: string;
  image: string;
}

export interface CartItem {
  id: number;
  title: string;
  price: number;
  image: string;
  quantity: number;
}

// ======================
// ALL AVAILABLE PRODUCTS (in Taka)
// ======================
export const availableProducts: CompareProduct[] = [
  {
    id: 1,
    title: "Classic Baseball Cap",
    price: 650,
    oldPrice: 800,
    stock: "In Stock",
    rating: 4.6,
    fabric: "Cotton",
    colors: ["Black", "Red", "Blue"],
    weight: "180g",
    brand: "Easy",
    image: "/assets/image/product/cap-1.jpg",
  },
  {
    id: 2,
    title: "Vintage Trucker Hat",
    price: 700,
    oldPrice: 900,
    stock: "In Stock",
    rating: 4.4,
    fabric: "Mesh & Cotton",
    colors: ["Brown", "Black"],
    weight: "200g",
    brand: "Easy",
    image: "/assets/image/product/cap-2.jpg",
  },
  {
    id: 3,
    title: "Premium Snapback",
    price: 950,
    oldPrice: 1200,
    stock: "In Stock",
    rating: 4.8,
    fabric: "Premium Cotton",
    colors: ["Black", "Grey"],
    weight: "210g",
    brand: "Easy",
    image: "/assets/image/product/cap-3.jpg",
  },
  {
    id: 4,
    title: "Urban Street Cap",
    price: 600,
    oldPrice: 750,
    stock: "In Stock",
    rating: 4.3,
    fabric: "Cotton",
    colors: ["White", "Black"],
    weight: "175g",
    brand: "Easy",
    image: "/assets/image/product/cap-4.jpg",
  },
  {
    id: 5,
    title: "Sport Performance Cap",
    price: 720,
    oldPrice: 900,
    stock: "In Stock",
    rating: 4.5,
    fabric: "Polyester",
    colors: ["Blue", "Black"],
    weight: "160g",
    brand: "Easy",
    image: "/assets/image/product/cap-5.jpg",
  },
  {
    id: 6,
    title: "Retro Dad Hat",
    price: 850,
    oldPrice: 1050,
    stock: "In Stock",
    rating: 4.7,
    fabric: "Washed Cotton",
    colors: ["Khaki", "Black"],
    weight: "190g",
    brand: "Easy",
    image: "/assets/image/product/cap-6.jpg",
  },
  {
    id: 7,
    title: "Designer Bucket Hat",
    price: 1000,
    oldPrice: 1300,
    stock: "In Stock",
    rating: 4.6,
    fabric: "Canvas",
    colors: ["Olive", "Black"],
    weight: "240g",
    brand: "Easy",
    image: "/assets/image/product/cap-1.jpg",
  },
  {
    id: 8,
    title: "Classic Beanie",
    price: 550,
    oldPrice: 700,
    stock: "In Stock",
    rating: 4.2,
    fabric: "Wool Blend",
    colors: ["Grey", "Black"],
    weight: "220g",
    brand: "Easy",
    image: "/assets/image/product/cap-2.jpg",
  },
  {
    id: 9,
    title: "Classic Baseball Cap Pro",
    price: 680,
    oldPrice: 850,
    stock: "In Stock",
    rating: 4.5,
    fabric: "Cotton",
    colors: ["Navy", "Black"],
    weight: "195g",
    brand: "Easy",
    image: "/assets/image/product/cap-3.jpg",
  },
  {
    id: 10,
    title: "Vintage Trucker Hat Pro",
    price: 750,
    oldPrice: 950,
    stock: "In Stock",
    rating: 4.4,
    fabric: "Mesh & Cotton",
    colors: ["Green", "Black"],
    weight: "205g",
    brand: "Easy",
    image: "/assets/image/product/cap-4.jpg",
  },
  {
    id: 11,
    title: "Premium Snapback Elite",
    price: 980,
    oldPrice: 1250,
    stock: "In Stock",
    rating: 4.9,
    fabric: "Premium Cotton",
    colors: ["Black", "Red"],
    weight: "215g",
    brand: "Easy",
    image: "/assets/image/product/cap-5.jpg",
  },
  {
    id: 12,
    title: "Urban Street Cap V2",
    price: 700,
    oldPrice: 880,
    stock: "In Stock",
    rating: 4.4,
    fabric: "Cotton",
    colors: ["Grey", "Black"],
    weight: "185g",
    brand: "Easy",
    image: "/assets/image/product/cap-6.jpg",
  },
];

// ======================
// MAIN COMPONENT
// ======================
export default function Compare() {
  const maxProducts = 4;
  const compareStorageKey = "compareProducts";
  const cartStorageKey = "cartItems";

  const [comparedProducts, setComparedProducts] = useState<CompareProduct[]>(() => {
    if (typeof window === "undefined") return [];
    const stored = localStorage.getItem(compareStorageKey);
    return stored ? JSON.parse(stored) : [];
  });

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") return [];
    const stored = localStorage.getItem(cartStorageKey);
    return stored ? JSON.parse(stored) : [];
  });

  useEffect(() => {
    localStorage.setItem(compareStorageKey, JSON.stringify(comparedProducts));
  }, [comparedProducts]);

  useEffect(() => {
    localStorage.setItem(cartStorageKey, JSON.stringify(cartItems));
  }, [cartItems]);

  const addProduct = (product: CompareProduct) => {
    if (
      comparedProducts.length < maxProducts &&
      !comparedProducts.some((p) => p.id === product.id)
    ) {
      setComparedProducts((prev) => [...prev, product]);
    }
  };

  const removeProduct = (id: number) => {
    setComparedProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const clearAll = () => {
    setComparedProducts([]);
  };

  const addToCart = (product: CompareProduct) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      } else {
        return [
          ...prev,
          {
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            quantity: 1,
          },
        ];
      }
    });

    alert(`Added "${product.title}" to cart!`);
  };

  const selectable = availableProducts.filter(
    (p) => !comparedProducts.some((cp) => cp.id === p.id)
  );

  const labels = ["Price", "Availability", "Rating", "Fabric", "Color", "Weight", "Brand"];

  return (
    <div className="bg-white text-gray-900 py-8 md:py-15">
      <div className="container mx-auto px-5">
        {comparedProducts.length > 0 && (
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Compare Products</h2>
            <button
              onClick={clearAll}
              className="text-sm text-red-600 hover:text-red-800 underline"
            >
              Clear all
            </button>
          </div>
        )}

        <div className="mb-4 text-right">
          <span className="text-sm text-gray-600 font-medium">
            Cart: {cartItems.reduce((sum, item) => sum + item.quantity, 0)} items
          </span>
        </div>

        <div
          className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-${
            comparedProducts.length + (comparedProducts.length < maxProducts ? 2 : 1)
          } gap-0`}
        >
          {/* LEFT LABEL COLUMN */}
          <div className="border border-slate-200 bg-white sticky top-0 z-10">
            <div className="h-[415px] flex items-center pl-6 text-sm font-medium text-gray-700">
              Product
            </div>
            <div className="border-t border-slate-200">
              {labels.map((label) => (
                <div
                  key={label}
                  className="row-height border-b border-slate-200 flex items-center pl-6 text-sm font-medium text-gray-600"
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
                onClick={() => removeProduct(product.id)}
                className="absolute top-4 right-4 z-20 bg-white rounded-full p-1.5 shadow hover:bg-gray-100"
                aria-label="Remove from comparison"
              >
                <AiOutlineClose size={18} className="text-gray-600" />
              </button>

              <div className="p-10 pt-16">
                <div className="h-[300px] flex items-center justify-center">
                  <Image
                    src={product.image}
                    width={300}
                    height={300}
                    alt={product.title}
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <h3 className="mt-4 text-center text-sm font-semibold">{product.title}</h3>
              </div>

              <div className="border-t border-slate-200">
                {/* Price in Taka */}
                <div className="row-height border-b border-slate-200 flex items-center gap-3 pl-6">
                  <span className="line-through text-gray-400 text-sm">৳{product.oldPrice}</span>
                  <span className="text-xl font-bold text-green-600">৳{product.price}</span>
                </div>

                <div className="row-height border-b border-slate-200 pl-6 text-sm">
                  {product.stock}
                </div>

                <div className="row-height border-b border-slate-200 flex items-center gap-1 pl-6">
                  {Array(Math.floor(product.rating))
                    .fill(null)
                    .map((_, i) => (
                      <Star key={i} size={18} className="fill-yellow-400 text-yellow-400" />
                    ))}
                  {product.rating % 1 >= 0.5 && (
                    <Star size={18} className="fill-yellow-400 text-yellow-400 opacity-50" />
                  )}
                  <span className="text-gray-600">({product.rating})</span>
                </div>

                <div className="row-height border-b border-slate-200 pl-6 text-sm">
                  {product.fabric}
                </div>

                <div className="row-height border-b border-slate-200 pl-6 text-sm">
                  {product.colors.join(", ")}
                </div>

                <div className="row-height border-b border-slate-200 pl-6 text-sm">
                  {product.weight}
                </div>

                <div className="row-height border-b border-slate-200 pl-6 text-sm">
                  {product.brand}
                </div>

                {/* ADD TO CART */}
                <div className="row-height flex justify-center py-4">
                  <button
                    onClick={() => addToCart(product)}
                    className="bg-[#0f172a] hover:bg-[#1e293b] text-white py-4 px-12 text-sm rounded-lg transition shadow-md"
                  >
                    ADD TO CART
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* ADD MORE CARD */}
          {comparedProducts.length < maxProducts && (
            <div className="border border-dashed border-slate-300 bg-gray-50">
              <div className="h-[415px] flex flex-col items-center justify-center gap-6 p-8">
                <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center text-7xl text-gray-400 shadow-xl">
                  +
                </div>
                <p className="text-lg text-gray-700 font-medium">Add Product to Compare</p>

                {selectable.length > 0 ? (
                  <select
                    onChange={(e) => {
                      const prod = availableProducts.find((p) => p.id === Number(e.target.value));
                      if (prod) {
                        addProduct(prod);
                        e.target.value = "";
                      }
                    }}
                    className="w-full max-w-sm px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    defaultValue=""
                  >
                    <option value="" disabled>
                      Select a product to compare...
                    </option>
                    {selectable.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} - ৳{p.price}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="text-sm text-gray-500">No more products to add</p>
                )}
              </div>

              <div className="border-t border-slate-200">
                {labels.map((_, i) => (
                  <div key={i} className="row-height border-b border-slate-200" />
                ))}
                <div className="row-height" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}