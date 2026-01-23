'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

interface OrderItem {
  id: number;
  name: string;
  image?: string;
  price: number;
  quantity: number;
  total: number;
  productId?: number;
}

interface Order {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  postalCode?: string;
  note?: string;
  paymentMethod: string;
  shippingMethod: string;
  shippingCost: number;
  subtotal: number;
  total: number;
  status: string;
  createdAt: string;
  items: OrderItem[];
}

export default function OrderDetailPage() {
  const params = useParams();
  const rawOrderId = params.id;
  // Ensure orderId is a string for the API call
  const orderId = Array.isArray(rawOrderId) ? rawOrderId[0] : rawOrderId;
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        if (!orderId) {
          throw new Error('Order ID is missing');
        }

        console.log('Fetching order:', orderId);
        const response = await fetch(`/api/orders/${orderId}`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        console.log('Response status:', response.status, response.statusText);

        if (!response.ok) {
          let errorData;
          const responseText = await response.text();
          console.log('Response text:', responseText);
          try {
            errorData = responseText ? JSON.parse(responseText) : {};
          } catch (e) {
            errorData = { error: responseText || `HTTP ${response.status}` };
          }
          console.error('API Error details:', errorData);
          const errorMessage = errorData?.error || errorData?.message || `Failed to fetch order (${response.status})`;
          throw new Error(errorMessage);
        }

        const data = await response.json();
        console.log('Order fetched successfully:', data);
        setOrder(data);
      } catch (error) {
        console.error('Error fetching order:', error);
        setError(error instanceof Error ? error.message : 'Failed to load order details');
      } finally {
        setIsLoading(false);
      }
    };

    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading order details...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <p className="text-red-600 mb-4">{error || 'Order not found'}</p>
        <Link href="/profile">
          <Button>Back to Profile</Button>
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 py-12">
        <div className="container max-w-4xl mx-auto px-4">
          <Link href="/profile" className="mb-6 inline-block">
            <Button variant="outline">← Back to Profile</Button>
          </Link>

          <div className="grid gap-6">
            {/* Order Header */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-2xl">Order #{order.id}</CardTitle>
                    <CardDescription>
                      Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </CardDescription>
                  </div>
                  <span className={`px-4 py-2 rounded-full text-sm font-bold ${
                    order.status === "PENDING"
                      ? "bg-yellow-100 text-yellow-800"
                      : order.status === "PROCESSING"
                      ? "bg-blue-100 text-blue-800"
                      : order.status === "SHIPPED"
                      ? "bg-purple-100 text-purple-800"
                      : "bg-green-100 text-green-800"
                  }`}>
                    {order.status}
                  </span>
                </div>
              </CardHeader>
            </Card>

            {/* Order Items */}
            <Card>
              <CardHeader>
                <CardTitle>Order Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {order.items.map((item) => (
                    <Link
                      key={item.id}
                      href={`/products/${item.productId || item.id}`}
                      className="border-b pb-4 last:border-b-0 block hover:bg-gray-50 -mx-6 px-6 py-4 cursor-pointer transition-colors rounded"
                    >
                      <div className="flex gap-4 items-start">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-20 h-20 object-cover rounded"
                          />
                        )}
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg hover:text-blue-600 transition-colors">{item.name}</h3>
                          <p className="text-gray-600 text-sm">Quantity: {item.quantity}</p>
                          <p className="text-sm text-gray-600 mt-2">৳{item.price} each</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">৳{item.total}</p>
                          <p className="text-xs text-blue-600 mt-2">View Details →</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Shipping & Billing */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Shipping Address</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <p className="font-semibold">{order.fullName}</p>
                  <p>{order.addressLine1}</p>
                  {order.addressLine2 && <p>{order.addressLine2}</p>}
                  <p>{order.city}, {order.postalCode}</p>
                  <p>📞 {order.phone}</p>
                  <p>📧 {order.email}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span>৳{order.subtotal}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Shipping ({order.shippingMethod})</span>
                    <span>৳{order.shippingCost}</span>
                  </div>
                  <div className="border-t pt-3 flex justify-between font-bold">
                    <span>Total</span>
                    <span className="text-lg">৳{order.total}</span>
                  </div>
                  <div className="pt-3">
                    <p className="text-sm text-gray-600">Payment Method</p>
                    <p className="font-semibold capitalize">{order.paymentMethod}</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {order.note && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Additional Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700">{order.note}</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
    </main>
  );
}
