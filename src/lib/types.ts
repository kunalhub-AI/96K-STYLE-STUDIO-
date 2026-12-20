export interface Subcategory {
  id: number;
  category_id: number;
  name: string;
  slug: string;
  display_order: number;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  department: 'men' | 'women';
  description: string;
  image_url: string;
  display_order: number;
  is_featured: number;
  product_count?: number;
  subcategories?: Subcategory[];
}

export interface ProductImage {
  id: number;
  product_id: number;
  url: string;
  alt_text: string;
  is_primary: number;
  display_order: number;
}

export interface ProductVariant {
  id: number;
  product_id: number;
  color: string;
  color_hex: string;
  image_url: string;
  gallery: string[];
  sizes: string[];
  stock: number;
  variant_sku: string;
  variant_price: number | null;
}

export interface PriceComparisonEntry {
  id: number;
  product_id: number;
  source: 'official' | 'amazon_in' | 'flipkart_in';
  source_name: string;
  mrp: number | null;
  selling_price: number | null;
  discount_pct: number | null;
  product_url: string;
  is_verified: boolean;
  last_updated: string | null;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  sku: string;
  category_id: number;
  department?: 'men' | 'women';
  category_name?: string;
  category_slug?: string;
  subcategory_id?: number | null;
  subcategory_name?: string | null;
  subcategory_slug?: string | null;
  description: string;
  short_description: string;
  price: number;
  discount_price: number | null;
  stock: number;
  sizes: string[];
  colors: string[];
  is_featured: boolean;
  is_new_arrival: boolean;
  is_best_seller: boolean;
  is_active: boolean;
  fabric: string;
  occasion?: string;
  brand?: string;
  is_demo_sample?: boolean;
  care_instructions: string;
  media_source_note: string;
  views_count: number;
  sales_count: number;
  images: ProductImage[];
  variants?: ProductVariant[];
  price_comparisons?: PriceComparisonEntry[];
  avg_rating: number;
  review_count: number;
  created_at: string;
}

export interface CartItem {
  id?: number;
  product_id: number;
  name: string;
  slug: string;
  image: string;
  price: number;
  discount_price: number | null;
  quantity: number;
  size: string;
  color: string;
  stock: number;
}

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  created_at?: string;
}

export interface Address {
  id: number;
  user_id: number;
  full_name: string;
  phone: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  pincode: string;
  is_default: number;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number | null;
  product_name: string;
  product_image: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
}

export interface OrderRecord {
  id: number;
  order_number: string;
  user_id: number | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: {
    full_name: string;
    phone: string;
    address_line1: string;
    address_line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  subtotal: number;
  discount_amount: number;
  shipping_charge: number;
  total_amount: number;
  coupon_code: string | null;
  payment_method: string;
  payment_status: string;
  order_status: string;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  upi_transaction_id: string | null;
  notes: string;
  tracking_number: string;
  status_history: Array<{ status: string; timestamp: string; note?: string }>;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
}

export interface ReviewRecord {
  id: number;
  product_id: number;
  product_name?: string;
  user_id: number;
  author_name: string;
  rating: number;
  title: string;
  comment: string;
  is_verified_purchase: boolean;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export interface CouponRecord {
  id: number;
  code: string;
  description: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order_amount: number;
  max_discount: number | null;
  usage_limit: number | null;
  used_count: number;
  is_active: number;
  expires_at: string | null;
}

export interface MediaItem {
  id: number;
  title: string;
  media_type: 'image' | 'video';
  section: string;
  url: string;
  caption: string;
  is_uploaded_original: number;
  display_order: number;
}
