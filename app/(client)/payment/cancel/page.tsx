"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { XCircle, AlertCircle } from "lucide-react";
import { Suspense } from "react";

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("sessionId");

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-50 to-white flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        <div className="flex flex-col items-center gap-6">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center">
            <XCircle className="w-10 h-10 text-orange-600" />
          </div>

          <div>
            <h1 className="text-3xl font-bold text-gray-900">Payment Cancelled</h1>
            <p className="text-gray-600 mt-2">Your payment session was cancelled</p>
          </div>

          {/* Information Card */}
          <div className="bg-orange-50 border border-orange-200 p-4 rounded-lg w-full text-left">
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-orange-900">What happens next?</p>
                <ul className="text-sm text-orange-800 mt-2 space-y-1 list-disc list-inside">
                  <li>Your order remains saved in your profile</li>
                  <li>You can retry payment anytime</li>
                  <li>Items are reserved for 24 hours</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Options Card */}
          <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg w-full text-left">
            <p className="text-sm font-semibold text-blue-900 mb-3">How would you like to proceed?</p>
            <div className="space-y-2 text-sm text-blue-800">
              <p>✓ Return to checkout to complete payment</p>
              <p>✓ Try a different payment method (COD available)</p>
              <p>✓ Review your order details first</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-3 w-full mt-6">
            <Link 
              href="/Checkout" 
              className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              Return to Checkout
            </Link>
            <Link 
              href="/profile?tab=orders" 
              className="inline-block bg-gray-200 text-gray-900 px-8 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
            >
              View My Orders
            </Link>
            <Link 
              href="/Cart" 
              className="inline-block text-blue-600 hover:text-blue-700 transition font-medium"
            >
              Return to Cart
            </Link>
          </div>

          {/* Help Section */}
          <div className="mt-6 pt-6 border-t text-xs text-gray-500">
            <p>Having trouble? <Link href="/Contact" className="text-blue-600 hover:underline">Contact support</Link></p>
            {sessionId && (
              <p className="mt-2 text-gray-400">Session ID: {sessionId.substring(0, 16)}...</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PaymentCancel() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <PaymentCancelContent />
    </Suspense>
  );
}
