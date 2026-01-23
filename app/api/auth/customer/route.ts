import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

interface CreateCustomerRequest {
  name: string;
  email: string;
  phone: string;
  password?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: CreateCustomerRequest = await request.json();

    const { name, email, phone, password } = body;

    // Validate required fields
    if (!name || !email || !phone) {
      return NextResponse.json(
        {
          success: false,
          error: "Name, email, and phone are required",
        },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid email format",
        },
        { status: 400 }
      );
    }

    // Check if customer already exists
    const existingCustomer = await prisma.customer.findUnique({
      where: { email },
    });

    if (existingCustomer) {
      return NextResponse.json(
        {
          success: false,
          error: "Customer with this email already exists",
        },
        { status: 409 }
      );
    }

    // Create new customer
    const customer = await prisma.customer.create({
      data: {
        name,
        email,
        phone,
        password: password || null, // Store password as plain text for now (consider hashing in production)
        emailVerified: false,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          customerId: customer.id,
          email: customer.email,
          name: customer.name,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating customer:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to create customer account",
      },
      { status: 500 }
    );
  }
}
