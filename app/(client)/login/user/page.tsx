'use client';

import { CustomerLoginForm } from "@/components/customer-login-form"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function UserLoginPage() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-6">
          <CustomerLoginForm />

          <Link href="/login" className="text-center text-sm">
            <Button variant="outline" className="w-full">
              ← Back to login options
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
