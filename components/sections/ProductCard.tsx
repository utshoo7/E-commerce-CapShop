'use client'; // Added this directive to make the component a Client Component, as it uses client-side hooks like useRouter and useAppDispatch

import Image from 'next/image';
import { IoCartOutline } from "react-icons/io5";
import { MdCompare } from "react-icons/md";
// import { BiSolidOffer } from "react-icons/bi";
import Link from 'next/link';
import { Product } from '@/app/generated/prisma/client';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addToCart } from '@/store/cartSlice';
import { addToCompare, removeFromCompare } from '@/store/compareSlice';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

interface ProductCardProps {
    product: Product;
    variant?: 'grid' | 'best-deals' | 'best-ShopOne';
}

export default function ProductCard({ product, variant = 'grid' }: ProductCardProps) {
    const dispatch = useAppDispatch()
    const router = useRouter()
    const compareItems = useAppSelector((state) => state.compare.items)
    const isInCompare = compareItems.some((item) => item.id === product.id)
    const [compareHovered, setCompareHovered] = useState(false)
    const [isMounted, setIsMounted] = useState(false)

    useEffect(() => {
        setIsMounted(true)
    }, [])

    const handleAddToCompare = (e: React.MouseEvent) => {
        e.stopPropagation()
        if (isInCompare) {
            dispatch(removeFromCompare(product.id))
        } else {
            dispatch(addToCompare({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
            }))
        }
    }
    if (variant === 'best-deals') {
        return (
            <div className="group bg-white overflow-visible shadow-md transition-shadow duration-300">
                <div className='cursor-pointer' onClick={() => router.push(`/products/${product.id}`)}>
                    <div className="relative overflow-hidden">
                        {/* Stock Badge */}
                        <div className="absolute top-3 left-3 z-20">
                            {product.stock > 0 ? (
                                <span className="bg-green-500 text-white px-3 py-1 text-xs font-semibold rounded-full" suppressHydrationWarning>
                                    {product.stock} in stock
                                </span>
                            ) : (
                                <span className="bg-red-500 text-white px-3 py-1 text-xs font-semibold rounded-full" suppressHydrationWarning>
                                    Out of Stock
                                </span>
                            )}
                        </div>
                        {/* Compare Button */}
                        <button
                            onClick={handleAddToCompare}
                            onMouseEnter={() => setCompareHovered(true)}
                            onMouseLeave={() => setCompareHovered(false)}
                            className={`absolute top-3 right-3 z-20 p-2 rounded-full transition-all duration-300 ${
                                isMounted && isInCompare
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-white text-gray-600 hover:bg-gray-100'
                            }`}
                            aria-label="Compare product"
                            type="button"
                        >
                            <MdCompare size={20} />
                        </button>
                        <Image
                            src={product?.image ?? ''}
                            alt={product.name}
                            width={400}
                            height={400}
                            className={`w-full object-cover transition-transform duration-500 group-hover:scale-110 ${product.stock === 0 ? 'opacity-50' : ''}`}
                        />
                        {/* Hover Overlay */}
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-4">
                            <button
                                onClick={(e) => {
                                    e.stopPropagation()
                                    if (product.stock > 0) {
                                        dispatch(addToCart(product))
                                    }
                                }}
                                type="button"
                                className={`px-6 py-3 flex items-center space-x-2 transition-colors text-lg font-semibold shadow-2xl transform group-hover:scale-105 duration-300 ${
                                    product.stock > 0
                                        ? 'bg-white text-gray-900 hover:bg-gray-100 cursor-pointer'
                                        : 'bg-gray-400 text-gray-600 cursor-not-allowed'
                                }`}>
                                <IoCartOutline />
                                <span>{product.stock > 0 ? "ADD TO CART" : "OUT OF STOCK"}</span>
                            </button>
                        </div>
                    </div>
                    {/* Product Details Card */}
                    <div className="p-4 pt-3 w-[90%] bg-white shadow-sm" style={{ marginTop: '-84px', position: 'relative', zIndex: 10 }}>
                        <h3 className="text-sm sm:text-base font-semibold text-gray-900 mb-1 truncate">{product.name}</h3>
                        <div className="flex flex-wrap items-baseline space-x-2">
                            <p className="text-lg font-bold text-gray-900">৳{product.price}</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }
    else if (variant === 'best-ShopOne') {
        return (
            <div className="group pb-4 sm:pb-6 lg:pb-10">
                <div className='cursor-pointer' onClick={() => router.push(`/products/${product.id}`)}>
                    <div className="relative overflow-hidden">
                        {/* Stock Badge */}
                        <div className="absolute top-3 left-3 z-20">
                            {product.stock > 0 ? (
                                <span className="bg-green-500 text-white px-3 py-1 text-xs font-semibold rounded-full" suppressHydrationWarning>
                                    {product.stock} in stock
                                </span>
                            ) : (
                                <span className="bg-red-500 text-white px-3 py-1 text-xs font-semibold rounded-full" suppressHydrationWarning>
                                    Out of Stock
                                </span>
                            )}
                        </div>
                        {/* Compare Button */}
                        <button
                            onClick={handleAddToCompare}
                            className={`absolute top-3 right-3 z-20 p-2 rounded-full transition-all duration-300 ${
                                isMounted && isInCompare
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-white text-gray-600 hover:bg-gray-100'
                            }`}
                            aria-label="Compare product"
                            type="button"
                        >
                            <MdCompare size={20} />
                        </button>
                        <Image
                            src={product?.image ?? ''}
                            alt={product.name}
                            width={400}
                            height={400}
                            className={`w-full h-100 object-cover transition-transform duration-500 group-hover:scale-110 ${product.stock === 0 ? 'opacity-50' : ''}`}
                        />
                        {/* Hover Overlay */}
                        <div
                            className={`absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300`}>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation()
                                    if (product.stock > 0) {
                                        dispatch(addToCart(product))
                                    }
                                }}
                                type="button"
                                className={`px-5 py-2.5 sm:px-6 sm:py-3 flex items-center space-x-2 transition-colors text-sm sm:text-base font-semibold shadow-lg ${
                                    product.stock > 0
                                        ? 'bg-white text-black hover:bg-gray-100 cursor-pointer'
                                        : 'bg-gray-400 text-gray-600 cursor-not-allowed'
                                }`}>
                                <IoCartOutline />
                                <span>{product.stock > 0 ? "ADD TO CART" : "OUT OF STOCK"}</span>
                            </button>
                        </div>
                    </div>
                    <div className="mt-4">
                        <h3 className="text-sm font-bold text-gray-900">{product.name}</h3>
                        <div className="flex flex-wrap items-baseline space-x-2 mt-1">
                            <p className="text-base font-bold text-gray-900">৳{product.price}</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }
    return (
        <div className="group pb-20 sm:pb-6 lg:pb-10">
            <div className='cursor-pointer' onClick={() => router.push(`/products/${product.id}`)}>
                <div className="relative overflow-hidden h-full">
                    {/* Stock Badge */}
                    <div className="absolute top-3 left-3 z-20">
                        {product.stock > 0 ? (
                            <span className="bg-green-500 text-white px-3 py-1 text-xs font-semibold rounded-full" suppressHydrationWarning>
                                {product.stock} in stock
                            </span>
                        ) : (
                            <span className="bg-red-500 text-white px-3 py-1 text-xs font-semibold rounded-full" suppressHydrationWarning>
                                Out of Stock
                            </span>
                        )}
                    </div>
                    {/* Compare Button */}
                    <button
                        onClick={handleAddToCompare}
                        className={`absolute top-3 right-3 z-20 p-2 rounded-full transition-all duration-300 ${
                            isMounted && isInCompare
                                ? 'bg-blue-600 text-white'
                                : 'bg-white text-gray-600 hover:bg-gray-100'
                        }`}
                        aria-label="Compare product"
                        type="button"
                    >
                        <MdCompare size={20} />
                    </button>
                    <Image
                        src={product?.image ?? ''}
                        alt={product.name}
                        width={400}
                        height={400}
                        className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 ${product.stock === 0 ? 'opacity-50' : ''}`}
                    />
                    {/* Hover Overlay */}
                    <div
                        className={`absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300`}>
                        <button
                            onClick={(e) => {
                                e.stopPropagation()
                                if (product.stock > 0) {
                                    dispatch(addToCart(product))
                                }
                            }}
                            type="button"
                            className={`px-5 py-2.5 sm:px-6 sm:py-3 flex items-center space-x-2 transition-colors text-sm sm:text-base font-semibold shadow-lg ${
                                product.stock > 0
                                    ? 'bg-white text-black hover:bg-gray-100 cursor-pointer'
                                    : 'bg-gray-400 text-gray-600 cursor-not-allowed'
                            }`}>
                            <IoCartOutline />
                            <span>{product.stock > 0 ? "ADD TO CART" : "OUT OF STOCK"}</span>
                        </button>
                    </div>
                </div>
                <div className="mt-4">
                    <h3 className="text-sm font-bold text-gray-900">{product.name}</h3>
                    <div className="flex flex-wrap items-baseline space-x-2 mt-1">
                        <p className="text-base font-bold text-gray-900">৳{product.price}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}