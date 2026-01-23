"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export type ProductFormData = {
    name: string
    price: number | string
    description: string
    categoryId: number
    image?: string
    images?: string[]
    stock?: number
}

export async function getProducts() {
    try {
        const products = await prisma.product.findMany({
            orderBy: {
                id: "desc",
            },
            include: {
                category: true,
                images: {
                    orderBy: {
                        order: "asc"
                    }
                }
            },
        })
        return { success: true, data: products }
    } catch (error) {
        console.error("Error fetching products:", error)
        return { success: false, error: "Failed to fetch products" }
    }
}

export async function getProductById(id: number) {
    try {
        const product = await prisma.product.findUnique({
            where: { id },
            include: {
                images: {
                    orderBy: {
                        order: "asc"
                    }
                }
            }
        })
        if (!product) {
            return { success: false, error: "Product not found" }
        }
        return { success: true, data: product }
    } catch (error) {
        console.error("Error fetching product:", error)
        return { success: false, error: "Failed to fetch product" }
    }
}

export async function createProduct(data: ProductFormData) {
    try {
        const product = await prisma.product.create({
            data: {
                name: data.name,
                price: Number(data.price),
                description: data.description,
                categoryId: data.categoryId,
                image: data.image || null,
                stock: data.stock || 0,
            },
            include: {
                images: {
                    orderBy: {
                        order: "asc"
                    }
                }
            }
        })

        // Create product images
        if (data.images && data.images.length > 0) {
            await Promise.all(
                data.images.map((imageUrl, index) =>
                    prisma.productImage.create({
                        data: {
                            productId: product.id,
                            imageUrl,
                            order: index,
                        },
                    })
                )
            )
        }

        revalidatePath("/admin/products")
        return { success: true, data: product }
    } catch (error) {
        console.error("Error creating product:", error)
        return { success: false, error: "Failed to create product" }
    }
}

export async function updateProduct(id: number, data: ProductFormData) {
    try {
        const product = await prisma.product.update({
            where: { id },
            data: {
                name: data.name,
                price: Number(data.price),
                description: data.description,
                categoryId: data.categoryId,
                image: data.image || null,
                stock: data.stock || 0,
            },
            include: {
                images: {
                    orderBy: {
                        order: "asc"
                    }
                }
            }
        })

        // Handle image updates
        if (data.images) {
            // Delete existing images
            await prisma.productImage.deleteMany({
                where: { productId: id }
            })

            // Create new images
            if (data.images.length > 0) {
                await Promise.all(
                    data.images.map((imageUrl, index) =>
                        prisma.productImage.create({
                            data: {
                                productId: id,
                                imageUrl,
                                order: index,
                            },
                        })
                    )
                )
            }
        }

        revalidatePath("/admin/products")
        revalidatePath(`/admin/products/${id}/edit`)
        return { success: true, data: product }
    } catch (error) {
        console.error("Error updating product:", error)
        return { success: false, error: "Failed to update product" }
    }
}

export async function deleteProduct(id: number) {
    try {
        await prisma.product.delete({
            where: { id },
        })

        revalidatePath("/admin/products")
        return { success: true }
    } catch (error) {
        console.error("Error deleting product:", error)
        return { success: false, error: "Failed to delete product" }
    }
}

export async function reduceProductStock(productId: number, quantity: number) {
    try {
        const product = await prisma.product.findUnique({
            where: { id: productId },
        })

        if (!product) {
            return { success: false, error: "Product not found" }
        }

        if (product.stock < quantity) {
            return { success: false, error: "Insufficient stock" }
        }

        const updated = await prisma.product.update({
            where: { id: productId },
            data: {
                stock: {
                    decrement: quantity,
                },
            },
        })

        revalidatePath("/")
        return { success: true, data: updated }
    } catch (error) {
        console.error("Error reducing stock:", error)
        return { success: false, error: "Failed to reduce stock" }
    }
}
