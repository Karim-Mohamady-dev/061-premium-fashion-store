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
  image: string;
}

export const PRODUCTS: Product[] = [
  { id: 'p01', category: 'coats', price: 248.7, stock: 'in', sizes: ['XS', 'S', 'M', 'L', 'XL'], colors: ['camel', 'charcoal', 'ivory'], panel: '#E7DCCF', icon: 'coat', monogram: 'MC', image: 'https://images.pexels.com/photos/19354455/pexels-photo-19354455/free-photo-of-woman-wearing-coat-and-white-sweater.jpeg?cs=tinysrgb&dpr=1&w=500' },
  { id: 'p02', category: 'coats', price: 212.4, stock: 'low', sizes: ['S', 'M', 'L'], colors: ['stone', 'olive'], panel: '#DDE3DA', icon: 'coat', monogram: 'ST', image: 'https://images.pexels.com/photos/35114789/pexels-photo-35114789/free-photo-of-elegant-woman-in-winter-fashion-coat-outdoors.jpeg?cs=tinysrgb&dpr=1&w=500' },
  { id: 'p03', category: 'coats', price: 189.6, stock: 'low', sizes: ['XS', 'S', 'M', 'L'], colors: ['navy', 'sand'], panel: '#DCE4E8', icon: 'coat', monogram: 'HJ', image: 'https://images.pexels.com/photos/30150815/pexels-photo-30150815/free-photo-of-stylish-woman-in-winter-fashion-outside-modern-building.jpeg?cs=tinysrgb&dpr=1&w=500' },
  { id: 'p04', category: 'dresses', price: 186.9, stock: 'in', sizes: ['XS', 'S', 'M', 'L'], colors: ['midnight', 'blush'], panel: '#E3DCE8', icon: 'dress', monogram: 'AD', image: 'https://images.pexels.com/photos/37015070/pexels-photo-37015070/free-photo-of-elegant-woman-in-blue-dress-against-draped-backdrop.jpeg?cs=tinysrgb&dpr=1&w=500' },
  { id: 'p05', category: 'dresses', price: 128.9, stock: 'in', sizes: ['XS', 'S', 'M', 'L', 'XL'], colors: ['sand', 'white'], panel: '#EFE7D8', icon: 'dress', monogram: 'LS', image: 'https://images.pexels.com/photos/27580017/pexels-photo-27580017/free-photo-of-a-woman-in-a-white-dress-is-standing-near-a-bridge.jpeg?cs=tinysrgb&dpr=1&w=500' },
  { id: 'p06', category: 'dresses', price: 142.3, stock: 'in', sizes: ['S', 'M', 'L'], colors: ['rust', 'navy'], panel: '#EADBD2', icon: 'dress', monogram: 'FW', image: 'https://images.pexels.com/photos/13452828/pexels-photo-13452828.jpeg?cs=tinysrgb&dpr=1&w=500' },
  { id: 'p07', category: 'knitwear', price: 96.3, stock: 'in', sizes: ['S', 'M', 'L', 'XL'], colors: ['oat', 'sage'], panel: '#E2E8E0', icon: 'knit', monogram: 'CK', image: 'https://images.pexels.com/photos/5710038/pexels-photo-5710038.jpeg?cs=tinysrgb&dpr=1&w=500' },
  { id: 'p08', category: 'knitwear', price: 74.6, stock: 'low', sizes: ['XS', 'S', 'M', 'L'], colors: ['charcoal', 'ivory'], panel: '#E8E2D8', icon: 'knit', monogram: 'RT', image: 'https://images.pexels.com/photos/5788200/pexels-photo-5788200.jpeg?cs=tinysrgb&dpr=1&w=500' },
  { id: 'p09', category: 'knitwear', price: 164.2, stock: 'in', sizes: ['S', 'M', 'L'], colors: ['blush', 'camel'], panel: '#EDE3DE', icon: 'knit', monogram: 'CC', image: 'https://images.pexels.com/photos/9185784/pexels-photo-9185784.jpeg?cs=tinysrgb&dpr=1&w=500' },
  { id: 'p10', category: 'accessories', price: 178.5, stock: 'in', sizes: ['oneSize'], colors: ['tan', 'black'], panel: '#E5D9C8', icon: 'bag', monogram: 'LT', image: 'https://images.pexels.com/photos/27174573/pexels-photo-27174573/free-photo-of-bag-on-yellow-background.jpeg?cs=tinysrgb&dpr=1&w=500' },
  { id: 'p11', category: 'accessories', price: 58.4, stock: 'in', sizes: ['oneSize'], colors: ['terracotta', 'navy'], panel: '#E9DCD6', icon: 'scarf', monogram: 'SS', image: 'https://images.pexels.com/photos/36455711/pexels-photo-36455711/free-photo-of-colorful-silk-scarf-on-white-shirt.jpeg?cs=tinysrgb&dpr=1&w=500' },
  { id: 'p12', category: 'accessories', price: 212.9, stock: 'out', sizes: ['oneSize'], colors: ['silver', 'gold'], panel: '#E1E3E6', icon: 'watch', monogram: 'MW', image: 'https://images.pexels.com/photos/34837833/pexels-photo-34837833/free-photo-of-minimalist-watch-on-rustic-wood-surface.jpeg?cs=tinysrgb&dpr=1&w=500' },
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
