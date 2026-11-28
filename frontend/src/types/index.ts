export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  image_url?: string;
  is_active: boolean | number;
  products_count?: number;
  created_at?: string;
}

export interface ProductImage {
  id?: number;
  image_url: string;
  image_type?: 'gallery' | 'marketing';
  sort_order?: number;
}

export interface Product {
  id: number;
  category_id: number | null;
  category_name?: string;
  category_slug?: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  old_price: number | null;
  stock_quantity: number;
  is_featured: boolean;
  is_active: boolean;
  main_image: string;
  images?: ProductImage[];
  gallery_images?: ProductImage[];
  marketing_images?: ProductImage[];
  created_at?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
export type DeliveryMethod = 'home_delivery' | 'store_pickup';

export interface OrderItem {
  id?: number;
  product_id: number | null;
  product_name: string;
  product_price: number;
  quantity: number;
  subtotal: number;
  product_image?: string;
}

export interface Order {
  id: number;
  order_reference: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string | null;
  delivery_address: string;
  city: string;
  delivery_method: DeliveryMethod;
  notes?: string | null;
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  status: OrderStatus;
  admin_notes?: string | null;
  created_at: string;
  items?: OrderItem[];
  items_count?: number;
}

export interface Settings {
  store_name?: string;
  store_tagline?: string;
  store_email?: string;
  store_phone?: string;
  store_address?: string;
  currency?: string;
  currency_code?: string;
  delivery_fee?: number;
  free_delivery_threshold?: number;
  hero_title?: string;
  hero_subtitle?: string;
  hero_image?: string;
  social_instagram?: string;
  social_twitter?: string;
  social_facebook?: string;
  [key: string]: any;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
}

export interface DashboardStats {
  total_products: number;
  total_orders: number;
  pending_orders: number;
  confirmed_orders: number;
  shipped_orders: number;
  delivered_orders: number;
  cancelled_orders: number;
  total_revenue: number;
}

export interface DashboardData {
  stats: DashboardStats;
  recent_orders: Order[];
  low_stock_products: Product[];
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    total: number;
    page: number;
    limit: number;
    total_pages: number;
  };
}
