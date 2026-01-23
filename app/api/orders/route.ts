import { NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import prisma from "@/lib/prisma"

const orderItemSchema = z.object({
    productId: z.number().int().positive(),
    name: z.string().min(1),
    image: z.string().optional().nullable(),
    price: z.number().int().nonnegative(),
    quantity: z.number().int().positive(),
})

const orderSchema = z.object({
    customer: z.object({
        fullName: z.string().min(2),
        email: z.string().email(),
        phone: z.string().min(6),
        addressLine1: z.string().min(5),
        addressLine2: z.string().optional().nullable(),
        city: z.string().min(2),
        postalCode: z.string().optional().nullable(),
        note: z.string().optional().nullable(),
    }),
    items: z.array(orderItemSchema).min(1),
    shipping: z.object({
        method: z.string().min(1),
        cost: z.number().int().nonnegative(),
    }),
    paymentMethod: z.enum(["online", "cod"]),
    customerId: z.string().optional(), // For customers who created an account
})

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const parsed = orderSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                {
                    success: false,
                    error: "Invalid order data",
                    issues: parsed.error.flatten(),
                },
                { status: 400 }
            )
        }

        const { customer, items, shipping, paymentMethod, customerId } = parsed.data
        const normalizedItems = items.map((item) => ({
            productId: item.productId,
            name: item.name,
            image: item.image ?? null,
            price: item.price,
            quantity: item.quantity,
            total: item.price * item.quantity,
        }))

        // Check stock availability for all products
        for (const item of normalizedItems) {
            const product = await prisma.product.findUnique({
                where: { id: item.productId },
            })

            if (!product) {
                return NextResponse.json(
                    {
                        success: false,
                        error: `Product not found: ${item.name}`,
                    },
                    { status: 404 }
                )
            }

            if (product.stock < item.quantity) {
                return NextResponse.json(
                    {
                        success: false,
                        error: `Insufficient stock for ${item.name}. Available: ${product.stock}, Requested: ${item.quantity}`,
                    },
                    { status: 400 }
                )
            }
        }

        const subtotal = normalizedItems.reduce((sum, item) => sum + item.total, 0)
        const total = subtotal + shipping.cost

        const order = await prisma.order.create({
            data: {
                customerId: customerId ?? null,
                fullName: customer.fullName,
                email: customer.email,
                phone: customer.phone,
                addressLine1: customer.addressLine1,
                addressLine2: customer.addressLine2 ?? "",
                city: customer.city,
                postalCode: customer.postalCode ?? "",
                note: customer.note ?? "",
                paymentMethod,
                shippingMethod: shipping.method,
                shippingCost: shipping.cost,
                subtotal,
                total,
                items: {
                    create: normalizedItems,
                },
            },
            select: {
                id: true,
            },
        })

        // Reduce stock for each product after order is created
        for (const item of normalizedItems) {
            await prisma.product.update({
                where: { id: item.productId },
                data: {
                    stock: {
                        decrement: item.quantity,
                    },
                },
            })
        }

        revalidatePath("/admin/orders")
        revalidatePath(`/admin/orders/${order.id}`)
        revalidatePath("/")

        return NextResponse.json(
            {
                success: true,
                data: {
                    orderId: order.id,
                },
            },
            { status: 201 }
        )
    } catch (error) {
        console.error("Error creating order:", error)
        return NextResponse.json(
            { success: false, error: "Failed to create order" },
            { status: 500 }
        )
    }
}

export async function GET(request: NextRequest) {
    try {
        // Get customer session from cookies
        const customerSessionToken = request.cookies.get('customer-session')?.value

        if (!customerSessionToken) {
            return NextResponse.json(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            )
        }

        // Decode the session token to get customerId
        let customerId: string
        try {
            const sessionData = JSON.parse(
                Buffer.from(customerSessionToken, "base64").toString("utf-8")
            )
            customerId = sessionData.customerId
        } catch (error) {
            return NextResponse.json(
                { success: false, error: "Invalid session" },
                { status: 401 }
            )
        }

        if (!customerId) {
            return NextResponse.json(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            )
        }

        // Fetch customer's orders with items
        const orders = await prisma.order.findMany({
            where: {
                customerId: customerId
            },
            include: { items: true },
            orderBy: { createdAt: "desc" },
        })

        return NextResponse.json(orders, { status: 200 })
    } catch (error) {
        console.error("Error fetching orders:", error)
        return NextResponse.json(
            { success: false, error: "Failed to fetch orders" },
            { status: 500 }
        )
    }
}
