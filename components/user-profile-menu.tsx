'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { HiEllipsisVertical } from 'react-icons/hi2'
import Image from 'next/image'
import { useAppDispatch } from '@/store/hooks'
import { clearCart } from '@/store/cartSlice'

interface CustomerData {
  id: string
  name: string
  email: string
  image?: string
}

interface Order {
  id: number
  fullName: string
  email: string
  phone: string
  total: number
  status: string
  createdAt: string
  items: OrderItem[]
}

interface OrderItem {
  id: number
  name: string
  image?: string
  price: number
  quantity: number
  total: number
}

export function UserProfileMenu() {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const [isOpen, setIsOpen] = useState(false)
  const [customer, setCustomer] = useState<CustomerData | null>(null)
  const [isPending, setIsPending] = useState(true)
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoadingOrders, setIsLoadingOrders] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Check customer session on mount
  useEffect(() => {
    const checkCustomerSession = async () => {
      try {
        const response = await fetch('/api/auth/customer/profile')
        if (response.ok) {
          const data = await response.json()
          setCustomer(data)
        } else {
          setCustomer(null)
        }
      } catch (error) {
        console.error('Error checking customer session:', error)
        setCustomer(null)
      } finally {
        setIsPending(false)
      }
    }

    checkCustomerSession()
  }, [])

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Fetch orders when dropdown opens and set up auto-refresh
  useEffect(() => {
    if (isOpen && customer?.id) {
      fetchOrders()
      
      // Set up auto-refresh every 10 seconds to check for status updates
      refreshIntervalRef.current = setInterval(() => {
        fetchOrders()
      }, 10000)
    }

    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current)
      }
    }
  }, [isOpen, customer?.id])

  const fetchOrders = async () => {
    setIsLoadingOrders(true)
    try {
      const response = await fetch('/api/orders')
      if (response.ok) {
        const data = await response.json()
        setOrders(data)
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error)
    } finally {
      setIsLoadingOrders(false)
    }
  }

  const handleLogout = async () => {
    try {
      // Call customer logout endpoint to clear session cookie
      await fetch('/api/auth/customer/logout', {
        method: 'POST',
      });
    } catch (error) {
      console.error('Error logging out:', error);
    }
    
    // Clear cart from Redux store
    dispatch(clearCart())
    
    setIsOpen(false)
    setCustomer(null)
    router.push('/')
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800'
      case 'PROCESSING':
        return 'bg-blue-100 text-blue-800'
      case 'SHIPPED':
        return 'bg-purple-100 text-purple-800'
      case 'DELIVERED':
        return 'bg-green-100 text-green-800'
      case 'CANCELLED':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Menu Button - 3 Dot Icon - Always visible */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-1.5 text-gray-600 hover:text-black hover:bg-gray-100 rounded-lg transition-colors"
        title="User Menu"
      >
        <HiEllipsisVertical size={24} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-2xl z-50 max-h-[80vh] overflow-y-auto">
          {/* Header with User Info */}
          <div className="px-4 py-4 border-b border-gray-200 bg-linear-to-r from-indigo-50 to-purple-50">
            {isPending ? (
              <p className="text-sm text-gray-600">Loading...</p>
            ) : customer ? (
              <>
                <p className="text-sm text-gray-600">Logged in as</p>
                <p className="font-semibold text-gray-900">{customer.name || 'Customer'}</p>
                <p className="text-xs text-gray-600">{customer.email}</p>
              </>
            ) : (
              <>
                <p className="text-sm text-gray-600 font-medium">Status</p>
                <p className="text-lg font-bold text-orange-600">Not Logged In</p>
                <p className="text-xs text-gray-600 mt-2">Login or create an account to track your orders</p>
              </>
            )}
          </div>

          {/* Orders Section - Only show if logged in */}
          {customer && (
            <div className="px-4 py-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900">Your Orders</h3>
                <Link
                  href="/profile"
                  className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
                  onClick={() => setIsOpen(false)}
                >
                  View All
                </Link>
              </div>

              {isLoadingOrders ? (
                <p className="text-sm text-gray-500 py-4 text-center">Loading orders...</p>
              ) : orders.length === 0 ? (
                <div className="text-center py-6 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-2">You haven't ordered anything yet</p>
                  <Link
                    href="/"
                    className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
                    onClick={() => setIsOpen(false)}
                  >
                    Start Shopping →
                  </Link>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => {
                        router.push('/profile')
                        setIsOpen(false)
                      }}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-medium text-sm text-gray-900">Order #{order.id}</p>
                          <p className="text-xs text-gray-600">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium whitespace-nowrap ml-2 ${getStatusColor(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </div>

                      {/* Items Preview */}
                      <div className="mb-2">
                        <p className="text-xs text-gray-600 mb-1">
                          {order.items.length} item{order.items.length !== 1 ? 's' : ''}:
                        </p>
                        <div className="flex gap-2 overflow-x-auto pb-1">
                          {order.items.slice(0, 3).map((item) => (
                            <div
                              key={item.id}
                              className="flex-shrink-0 relative group"
                            >
                              {item.image ? (
                                <Image
                                  src={item.image}
                                  alt={item.name}
                                  width={40}
                                  height={40}
                                  className="w-10 h-10 object-cover rounded"
                                />
                              ) : (
                                <div className="w-10 h-10 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-600">
                                  No img
                                </div>
                              )}
                              {item.quantity > 1 && (
                                <span className="absolute -bottom-1 -right-1 bg-black text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                                  {item.quantity}
                                </span>
                              )}
                              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                {item.name}
                              </div>
                            </div>
                          ))}
                          {order.items.length > 3 && (
                            <div className="flex-shrink-0 w-10 h-10 bg-gray-100 rounded flex items-center justify-center text-xs font-medium text-gray-600">
                              +{order.items.length - 3}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Order Total */}
                      <div className="border-t border-gray-200 pt-2">
                        <p className="text-sm font-semibold text-gray-900">
                          Total: ৳{order.total.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Footer Actions */}
          <div className="px-4 py-4 border-t border-gray-200 space-y-2">
            {customer ? (
              <>
                <Link
                  href="/profile"
                  className="block w-full px-3 py-2 text-center text-sm font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  See Full Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full px-3 py-2 text-center text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login/user"
                  className="block w-full px-3 py-2 text-center text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  Customer Login
                </Link>
                <Link
                  href="/login/signup"
                  className="block w-full px-3 py-2 text-center text-sm font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors border border-indigo-600"
                  onClick={() => setIsOpen(false)}
                >
                  Create Account
                </Link>
                <Link
                  href="/login"
                  className="block w-full px-3 py-2 text-center text-sm font-medium text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  Admin Login
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
