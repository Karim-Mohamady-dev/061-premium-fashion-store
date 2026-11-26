export type StockState = 'in' | 'low' | 'out';

export type Category = 'coats' | 'dresses' | 'knitwear' | 'accessories';

export interface Product {
  id: string;
  category: Category;
  price: number;
  stock: StockState;
  sizes: string[];
  colors: string[];
  panel: string;
  icon: 'coat' | 'dress' | 'knit' | 'bag' | 'scarf' | 'watch';
  monogram: string;
}

export const PRODUCTS: Product[] = [
  { id: 'p01', category: 'coats', price: 248.7, stock: 'in', sizes: ['XS', 'S', 'M', 'L', 'XL'], colors: ['camel', 'charcoal', 'ivory'], panel: '#E7DCCF', icon: 'coat', monogram: 'MC' },
  { id: 'p02', category: 'coats', price: 212.4, stock: 'low', sizes: ['S', 'M', 'L'], colors: ['stone', 'olive'], panel: '#DDE3DA', icon: 'coat', monogram: 'ST' },
  { id: 'p03', category: 'coats', price: 189.6, stock: 'low', sizes: ['XS', 'S', 'M', 'L'], colors: ['navy', 'sand'], panel: '#DCE4E8', icon: 'coat', monogram: 'HJ' },
  { id: 'p04', category: 'dresses', price: 186.9, stock: 'in', sizes: ['XS', 'S', 'M', 'L'], colors: ['midnight', 'blush'], panel: '#E3DCE8', icon: 'dress', monogram: 'AD' },
  { id: 'p05', category: 'dresses', price: 128.9, stock: 'in', sizes: ['XS', 'S', 'M', 'L', 'XL'], colors: ['sand', 'white'], panel: '#EFE7D8', icon: 'dress', monogram: 'LS' },
  { id: 'p06', category: 'dresses', price: 142.3, stock: 'in', sizes: ['S', 'M', 'L'], colors: ['rust', 'navy'], panel: '#EADBD2', icon: 'dress', monogram: 'FW' },
  { id: 'p07', category: 'knitwear', price: 96.3, stock: 'in', sizes: ['S', 'M', 'L', 'XL'], colors: ['oat', 'sage'], panel: '#E2E8E0', icon: 'knit', monogram: 'CK' },
  { id: 'p08', category: 'knitwear', price: 74.6, stock: 'low', sizes: ['XS', 'S', 'M', 'L'], colors: ['charcoal', 'ivory'], panel: '#E8E2D8', icon: 'knit', monogram: 'RT' },
  { id: 'p09', category: 'knitwear', price: 164.2, stock: 'in', sizes: ['S', 'M', 'L'], colors: ['blush', 'camel'], panel: '#EDE3DE', icon: 'knit', monogram: 'CC' },
  { id: 'p10', category: 'accessories', price: 178.5, stock: 'in', sizes: ['oneSize'], colors: ['tan', 'black'], panel: '#E5D9C8', icon: 'bag', monogram: 'LT' },
  { id: 'p11', category: 'accessories', price: 58.4, stock: 'in', sizes: ['oneSize'], colors: ['terracotta', 'navy'], panel: '#E9DCD6', icon: 'scarf', monogram: 'SS' },
  { id: 'p12', category: 'accessories', price: 212.9, stock: 'out', sizes: ['oneSize'], colors: ['silver', 'gold'], panel: '#E1E3E6', icon: 'watch', monogram: 'MW' },
];

export interface CartItem {
  productId: string;
  size: string;
  color: string;
  qty: number;
}

export const FREE_SHIPPING_THRESHOLD = 150;

export function formatPrice(value: number): string {
  return `$${value.toFixed(2)}`;
}
