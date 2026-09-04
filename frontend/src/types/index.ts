export interface User {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: 'customer' | 'admin';
  created_at?: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  icon: string | null;
  sort_order: number;
  is_active: number;
  product_count?: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  details: string | null;
  price: number;
  old_price: number | null;
  images: string[];
  category_id: number | null;
  category_name?: string | null;
  category_slug?: string | null;
  stock: number;
  is_active: number;
  is_featured: number;
  created_at: string;
}

export interface PortfolioItem {
  id: number;
  title: string;
  description: string | null;
  category: string | null;
  images: string[];
  is_active: number;
  created_at: string;
}

export interface OrderItem {
  id: number;
  product_id: number | null;
  product_name: string;
  price: number;
  quantity: number;
}

export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';

export interface Order {
  id: number;
  order_number: string;
  user_id: number | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  address: string;
  notes: string | null;
  items_total: number;
  shipping_fee: number;
  total: number;
  status: OrderStatus;
  created_at: string;
  items: OrderItem[];
}

export type RequestStatus =
  | 'new'
  | 'reviewing'
  | 'accepted'
  | 'designing'
  | 'ready'
  | 'completed'
  | 'rejected'
  | 'cancelled'
  | 'info_needed';

export interface CustomRequestFile {
  id: number;
  filename: string;
  path: string;
  mime_type: string | null;
  size: number | null;
}

export interface CustomRequest {
  id: number;
  request_number: string;
  user_id: number | null;
  customer_name: string;
  phone: string;
  email: string | null;
  occasion: string | null;
  gift_type: string | null;
  budget: number | null;
  quantity: number;
  deadline: string | null;
  idea: string;
  colors: string | null;
  inscription_text: string | null;
  recipient_name: string | null;
  notes: string | null;
  status: RequestStatus;
  internal_note: string | null;
  created_at: string;
  files: CustomRequestFile[];
}

export interface Notification {
  id: number;
  title: string;
  message: string | null;
  type: string;
  link: string | null;
  is_read: number;
  created_at: string;
}

export interface Settings {
  store_name: string;
  store_tagline: string;
  store_description: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  instagram: string;
  twitter: string;
  facebook: string;
  tiktok: string;
  announcement: string;
}

export interface Paginated<T> {
  total: number;
  page: number;
  pages: number;
}

export const ORDER_STATUS_META: Record<OrderStatus, { label: string; color: string; dot: string }> = {
  pending: { label: 'قيد الانتظار', color: 'bg-amber-100 text-amber-800', dot: 'bg-amber-500' },
  confirmed: { label: 'مؤكد', color: 'bg-sky-100 text-sky-800', dot: 'bg-sky-500' },
  preparing: { label: 'قيد التجهيز', color: 'bg-violet-100 text-violet-800', dot: 'bg-violet-500' },
  ready: { label: 'جاهز للاستلام', color: 'bg-teal-100 text-teal-800', dot: 'bg-teal-500' },
  delivered: { label: 'تم التسليم', color: 'bg-emerald-100 text-emerald-800', dot: 'bg-emerald-500' },
  cancelled: { label: 'ملغي', color: 'bg-red-100 text-red-700', dot: 'bg-red-500' },
};

export const REQUEST_STATUS_META: Record<RequestStatus, { label: string; color: string; dot: string }> = {
  new: { label: 'جديد', color: 'bg-amber-100 text-amber-800', dot: 'bg-amber-500' },
  reviewing: { label: 'قيد المراجعة', color: 'bg-sky-100 text-sky-800', dot: 'bg-sky-500' },
  accepted: { label: 'مقبول', color: 'bg-violet-100 text-violet-800', dot: 'bg-violet-500' },
  designing: { label: 'قيد التصميم', color: 'bg-indigo-100 text-indigo-800', dot: 'bg-indigo-500' },
  ready: { label: 'جاهز', color: 'bg-teal-100 text-teal-800', dot: 'bg-teal-500' },
  completed: { label: 'مكتمل', color: 'bg-emerald-100 text-emerald-800', dot: 'bg-emerald-500' },
  rejected: { label: 'مرفوض', color: 'bg-red-100 text-red-700', dot: 'bg-red-500' },
  cancelled: { label: 'ملغي', color: 'bg-red-100 text-red-700', dot: 'bg-red-500' },
  info_needed: { label: 'بحاجة لمعلومات', color: 'bg-orange-100 text-orange-800', dot: 'bg-orange-500' },
};

export const ORDER_FLOW: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'ready', 'delivered'];
export const REQUEST_FLOW: RequestStatus[] = ['new', 'reviewing', 'accepted', 'designing', 'ready', 'completed'];
