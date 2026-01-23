import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcrypt";
import { cookies } from "next/headers";

interface CustomerLoginRequest {
  email: string;
  password: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: CustomerLoginRequest = await request.json();

    const { email, password } = body;

    // Validate required fields
    if (!email || !password) {
      return NextResponse.json(
        {
          success: false,
          error: "Email and password are required",
        },
        { status: 400 }
      );
    }

    // Find customer by email
    const customer = await prisma.customer.findUnique({
      where: { email },
    });

    if (!customer) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid email or password",
        },
        { status: 401 }
      );
    }

    // Check if customer is active
    if (!customer.isActive || customer.isBlocked) {
      return NextResponse.json(
        {
          success: false,
          error: "Customer account is inactive or blocked",
        },
        { status: 403 }
      );
    }

    // Verify password
    if (!customer.password) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid email or password",
        },
        { status: 401 }
      );
    }

    const isPasswordValid = await bcrypt.compare(password, customer.password);

    if (!isPasswordValid) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid email or password",
        },
        { status: 401 }
      );
    }

    // Create session token
    const sessionToken = Buffer.from(
      JSON.stringify({
        customerId: customer.id,
        email: customer.email,
        type: "customer",
      })
    ).toString("base64");

    // Set secure cookie
    const cookieStore = await cookies();
    cookieStore.set("customer-session", sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          customerId: customer.id,
          email: customer.email,
          name: customer.name,
          type: "customer",
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error logging in customer:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to login customer account",
      },
      { status: 500 }
    );
  }
}
