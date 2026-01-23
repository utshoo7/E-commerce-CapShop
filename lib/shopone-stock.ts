// Utility to manage ShopOne product stock (hardcoded products)
// This stores stock quantities in localStorage with a namespace

const SHOPONE_STOCK_KEY = 'shopone_stock';
const SHOP_ONE_PRODUCT_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

// Helper to generate random stock (5, 7, or 10)
export const getRandomStock = () => {
  const stockOptions = [5, 7, 10];
  return stockOptions[Math.floor(Math.random() * stockOptions.length)];
};

// Initialize stock for ShopOne products
export const initializeShopOneStock = () => {
  if (typeof window === 'undefined') return;
  
  const existing = localStorage.getItem(SHOPONE_STOCK_KEY);
  if (existing) return; // Already initialized
  
  const stockData: Record<number, number> = {};
  SHOP_ONE_PRODUCT_IDS.forEach((id) => {
    stockData[id] = getRandomStock();
  });
  
  localStorage.setItem(SHOPONE_STOCK_KEY, JSON.stringify(stockData));
};

// Get stock for a product
export const getProductStock = (productId: number): number => {
  if (typeof window === 'undefined') return 0;
  
  const stockData = localStorage.getItem(SHOPONE_STOCK_KEY);
  if (!stockData) {
    initializeShopOneStock();
    return getProductStock(productId);
  }
  
  const stock = JSON.parse(stockData);
  return stock[productId] ?? 0;
};

// Decrease stock for a product
export const decreaseProductStock = (productId: number, quantity: number): boolean => {
  if (typeof window === 'undefined') return false;
  
  const stockData = localStorage.getItem(SHOPONE_STOCK_KEY);
  if (!stockData) return false;
  
  const stock = JSON.parse(stockData);
  if ((stock[productId] ?? 0) >= quantity) {
    stock[productId] = (stock[productId] ?? 0) - quantity;
    localStorage.setItem(SHOPONE_STOCK_KEY, JSON.stringify(stock));
    return true;
  }
  
  return false;
};

// Get all ShopOne stock data
export const getAllShopOneStock = (): Record<number, number> => {
  if (typeof window === 'undefined') return {};
  
  const stockData = localStorage.getItem(SHOPONE_STOCK_KEY);
  if (!stockData) {
    initializeShopOneStock();
    return getAllShopOneStock();
  }
  
  return JSON.parse(stockData);
};

// Reset stock for ShopOne products (useful for testing)
export const resetShopOneStock = () => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(SHOPONE_STOCK_KEY);
  initializeShopOneStock();
};

// Check if a product is a ShopOne product
export const isShopOneProduct = (productId: number): boolean => {
  return SHOP_ONE_PRODUCT_IDS.includes(productId);
};
