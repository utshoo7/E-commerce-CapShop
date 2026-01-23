'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminProfilePage() {
  const router = useRouter();
  const [adminData, setAdminData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    const checkAdmin = async () => {
      try {
        const response = await fetch('/api/auth/admin/profile');
        if (response.ok) {
          const data = await response.json();
          setAdminData(data);
        } else {
          // Not authenticated as admin, redirect
          router.push('/admin/login');
        }
      } catch (error) {
        console.error('Error fetching admin profile:', error);
        router.push('/admin/login');
      } finally {
        setIsLoading(false);
      }
    };

    checkAdmin();
  }, [router]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch('/api/auth/admin/logout', { method: 'POST' });
      router.push('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 py-12">
      <div className="container max-w-6xl mx-auto px-4">
        {/* Header Section */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Admin Dashboard
            </h1>
            <p className="text-gray-600">Welcome back, Admin</p>
          </div>
          <Button
            variant="outline"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="bg-red-50 hover:bg-red-100 text-red-600"
          >
            {isLoggingOut ? 'Logging out...' : 'Logout'}
          </Button>
        </div>

        {/* Profile Info Card */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Admin Profile Information</CardTitle>
            <CardDescription>Your admin account details</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Full Name</p>
                <p className="text-lg font-semibold">{adminData?.name || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="text-lg font-semibold">{adminData?.email || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Account Type</p>
                <p className="text-lg font-semibold capitalize bg-purple-100 text-purple-800 w-fit px-3 py-1 rounded-full">
                  Admin
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Phone</p>
                <p className="text-lg font-semibold">{adminData?.phone || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <p className="text-lg font-semibold">
                  {adminData?.isActive ? (
                    <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">Active</span>
                  ) : (
                    <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm">Inactive</span>
                  )}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Member Since</p>
                <p className="text-lg font-semibold">
                  {adminData?.createdAt ? new Date(adminData.createdAt).toLocaleDateString() : 'N/A'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Links */}
        <Card>
          <CardHeader>
            <CardTitle>Admin Functions</CardTitle>
            <CardDescription>Quick access to admin features</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <Button className="w-full" onClick={() => router.push('/admin/dashboard')}>
                Go to Dashboard
              </Button>
              <Button variant="outline" className="w-full" onClick={() => router.push('/admin/products')}>
                Manage Products
              </Button>
              <Button variant="outline" className="w-full" onClick={() => router.push('/admin/categories')}>
                Manage Categories
              </Button>
              <Button variant="outline" className="w-full" onClick={() => router.push('/admin/orders')}>
                Manage Orders
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
