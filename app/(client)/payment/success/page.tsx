"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle, Loader, AlertCircle } from "lucide-react";
import { Suspense } from "react";

interface PaymentData {
  orderId: number;
  email: string;
  total: number;
  paymentStatus: string;
  sessionStatus: string;
  isPaid: boolean;
  amountTotal: number;
  itemCount: number;
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("sessionId");
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<PaymentData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const verifyPayment = async () => {
      if (!sessionId) {
        setError("No session ID provided");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`/api/payment/verify?sessionId=${sessionId}`);
        const result = await response.json();

        if (result.success && result.data) {
          setData(result.data);
          setError(null);
        } else {
          // If verification fails on first attempt, retry after 2 seconds
          if (retryCount < 2) {
            setTimeout(() => {
              setRetryCount(prev => prev + 1);
            }, 2000);
            return;
          }
          setError(result.error || "Could not verify payment");
        }
      } catch (err) {
        console.error("Verification error:", err);
        if (retryCount < 2) {
          setTimeout(() => {
            setRetryCount(prev => prev + 1);
          }, 2000);
          return;
        }
        setError("Failed to verify payment. Please contact support.");
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, [sessionId, retryCount]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount / 100);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        {loading ? (
          <div className="flex flex-col items-center gap-4">
            <Loader className="w-12 h-12 text-green-600 animate-spin" />
            <p className="text-lg font-medium text-gray-700">Verifying payment...</p>
            <p className="text-sm text-gray-500">Please wait while we confirm your transaction</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
              <AlertCircle className="w-10 h-10 text-red-600" />
            </div>
            <h1 className="text-3xl font-bold text-red-600">Payment Verification Failed</h1>
            <p className="text-gray-600 text-sm">{error}</p>
            <p className="text-xs text-gray-500 bg-gray-100 p-2 rounded">
              Session ID: {sessionId?.substring(0, 20)}...
            </p>
            <div className="flex flex-col gap-2 w-full mt-6">
              <button 
                onClick={() => {
                  setLoading(true);
                  setRetryCount(0);
                  setError(null);
                }}
                className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Retry Verification
              </button>
              <Link 
                href="/Cart" 
                className="inline-block bg-gray-200 text-gray-900 px-8 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
              >
                Return to Cart
              </Link>
            </div>
          </div>
        ) : data ? (
          <div className="flex flex-col items-center gap-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center animate-bounce">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Payment Successful!</h1>
              <p className="text-gray-600 mt-2">Your order has been confirmed</p>
            </div>

            {/* Order Details Card */}
            <div className="bg-white border-2 border-green-200 p-6 rounded-lg w-full text-left">
              <div className="space-y-3">
                <div className="flex justify-between items-center pb-3 border-b">
                  <span className="text-gray-600 font-medium">Order Number</span>
                  <span className="text-xl font-bold text-green-600">#{data.orderId}</span>
                </div>

                <div className="flex justify-between items-center pb-3 border-b">
                  <span className="text-gray-600 font-medium">Amount Paid</span>
                  <span className="text-lg font-semibold text-gray-900">
                    {formatCurrency(data.amountTotal)}
                  </span>
                </div>

                <div className="flex justify-between items-center pb-3 border-b">
                  <span className="text-gray-600 font-medium">Items</span>
                  <span className="font-semibold text-gray-900">{data.itemCount}</span>
                </div>

                <div className="flex justify-between items-center pb-3 border-b">
                  <span className="text-gray-600 font-medium">Payment Status</span>
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold capitalize">
                    {data.paymentStatus}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-gray-600 font-medium">Email</span>
                  <span className="text-sm text-gray-700 break-all">{data.email}</span>
                </div>
              </div>
            </div>

            {/* Confirmation Message */}
            <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg w-full">
              <p className="text-sm text-gray-700">
                ✓ A confirmation email has been sent to <span className="font-semibold">{data.email}</span>
              </p>
              <p className="text-xs text-gray-600 mt-2">
                You can track your order status in your profile
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-3 w-full mt-6">
              <Link 
                href={`/profile?tab=orders`}
                className="inline-block bg-green-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700 transition"
              >
                Track Your Order
              </Link>
              <Link 
                href="/ShopOne" 
                className="inline-block bg-gray-200 text-gray-900 px-8 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
              >
                Continue Shopping
              </Link>
            </div>

            {/* Help Text */}
            <p className="text-xs text-gray-500 mt-4">
              Need help? <Link href="/Contact" className="text-blue-600 hover:underline">Contact our support team</Link>
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function PaymentSuccess() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader className="w-12 h-12 text-green-600 animate-spin" /></div>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
