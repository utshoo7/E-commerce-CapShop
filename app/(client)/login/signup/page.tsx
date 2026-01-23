'use client';

import { CustomerSignupForm } from "@/components/customer-signup-form"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function SignupPage() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-6">
          <CustomerSignupForm />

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
