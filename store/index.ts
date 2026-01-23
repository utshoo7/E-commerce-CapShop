import { configureStore } from "@reduxjs/toolkit"
import cartReducer, { CartItem } from "./cartSlice"
import compareReducer, { CompareItem } from "./compareSlice"

// Load cart from localStorage
const loadCartFromStorage = (): CartItem[] => {
    if (typeof window === "undefined") return []
    try {
        const saved = localStorage.getItem("cart")
        return saved ? JSON.parse(saved) : []
    } catch {
        return []
    }
}

// Save cart to localStorage
const saveCartToStorage = (items: CartItem[]) => {
    if (typeof window === "undefined") return
    try {
        localStorage.setItem("cart", JSON.stringify(items))
    } catch {
        // Ignore localStorage errors
    }
}

// Load compare from localStorage
const loadCompareFromStorage = (): CompareItem[] => {
    if (typeof window === "undefined") return []
    try {
        const saved = localStorage.getItem("compare")
        return saved ? JSON.parse(saved) : []
    } catch {
        return []
    }
}

// Save compare to localStorage
const saveCompareToStorage = (items: CompareItem[]) => {
    if (typeof window === "undefined") return
    try {
        localStorage.setItem("compare", JSON.stringify(items))
    } catch {
        // Ignore localStorage errors
    }
}

// Create store with preloaded state
const preloadedState = {
    cart: {
        items: loadCartFromStorage(),
    },
    compare: {
        items: loadCompareFromStorage(),
        maxItems: 5,
    },
}

export const store = configureStore({
    reducer: {
        cart: cartReducer,
        compare: compareReducer,
    },
    preloadedState,
})

// Subscribe to store changes to persist data
store.subscribe(() => {
    saveCartToStorage(store.getState().cart.items)
    saveCompareToStorage(store.getState().compare.items)
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
