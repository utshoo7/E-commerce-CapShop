import { createSlice, PayloadAction } from "@reduxjs/toolkit"

export interface CompareItem {
  id: number
  name: string
  price: number
  oldPrice?: number
  image?: string | null
  rating?: number
  stock?: string
  fabric?: string
  colors?: string[]
  weight?: string
  brand?: string
  categoryId?: number
  categoryName?: string
}

interface CompareState {
  items: CompareItem[]
  maxItems: number
}

const initialState: CompareState = {
  items: [],
  maxItems: 5,
}

export const compareSlice = createSlice({
  name: "compare",
  initialState,
  reducers: {
    addToCompare: (state, action: PayloadAction<CompareItem>) => {
      const exists = state.items.some((item) => item.id === action.payload.id)
      if (!exists && state.items.length < state.maxItems) {
        state.items.push(action.payload)
      }
    },
    removeFromCompare: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter((item) => item.id !== action.payload)
    },
    clearCompare: (state) => {
      state.items = []
    },
    setCompareItems: (state, action: PayloadAction<CompareItem[]>) => {
      state.items = action.payload.slice(0, state.maxItems)
    },
  },
})

export const { addToCompare, removeFromCompare, clearCompare, setCompareItems } =
  compareSlice.actions
export default compareSlice.reducer
