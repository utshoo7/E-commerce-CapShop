import { useEffect, useState } from 'react'
import { useAppSelector } from '@/store/hooks'
import { getProductStock, isShopOneProduct } from '@/lib/shopone-stock'

/**
 * Hook to manage and display ShopOne product stock
 * Updates whenever the cart changes to reflect current stock
 */
export const useShopOneStock = () => {
  const cartItems = useAppSelector((state) => state.cart.items)
  const [shopOneStock, setShopOneStock] = useState<Record<number, number>>({})

  useEffect(() => {
    // Update stock display for ShopOne products in cart
    const updatedStock: Record<number, number> = {}
    
    cartItems.forEach((item) => {
      if (isShopOneProduct(item.id)) {
        updatedStock[item.id] = getProductStock(item.id)
      }
    })
    
    setShopOneStock(updatedStock)
  }, [cartItems])

  return {
    shopOneStock,
    getStockForProduct: (productId: number) => {
      if (isShopOneProduct(productId)) {
        return getProductStock(productId)
      }
      return 0
    },
  }
}
