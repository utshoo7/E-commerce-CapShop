import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcrypt";
import { cookies } from "next/headers";

interface AdminLoginRequest {
  email: string;
  password: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: AdminLoginRequest = await request.json();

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

    // Find admin by email
    const admin = await prisma.admin.findUnique({
      where: { email },
    });

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid email or password",
        },
        { status: 401 }
      );
    }

    // Check if admin is active
    if (!admin.isActive || admin.isBlocked) {
      return NextResponse.json(
        {
          success: false,
          error: "Admin account is inactive or blocked",
        },
        { status: 403 }
      );
    }

    // Verify password
    if (!admin.password) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid email or password",
        },
        { status: 401 }
      );
    }

    const isPasswordValid = await bcrypt.compare(password, admin.password);

    if (!isPasswordValid) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid email or password",
        },
        { status: 401 }
      );
    }

    // Create session token (you can use JWT or a custom session mechanism)
    const sessionToken = Buffer.from(
      JSON.stringify({
        adminId: admin.id,
        email: admin.email,
        type: "admin",
      })
    ).toString("base64");

    // Set secure cookie
    const cookieStore = await cookies();
    cookieStore.set("admin-session", sessionToken, {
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
          adminId: admin.id,
          email: admin.email,
          name: admin.name,
          type: "admin",
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error logging in admin:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to login admin account",
      },
      { status: 500 }
    );
  }
}
