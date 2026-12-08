export type UserRole = "USER" | "ADMIN";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REJECTED"
  | "RETURN_REQUESTED"
  | "RETURNED"
  | "RETURN_REJECTED";

export type RevenueEntryType = "SALE" | "REFUND";

export interface ProductVariant {
  name: string;
  value: string;
  stock: number;
}

export interface ProductDTO {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice?: number | null;
  category: string;
  subcategory: string;
  brand: string;
  images: string[];
  stock: number;
  variants: ProductVariant[];
  featured: boolean;
  isActive: boolean;
  isDeleted?: boolean;
  rating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CartItemDTO {
  productId: string;
  name: string;
  slug: string;
  price: number;
  image: string;
  variant?: string;
  quantity: number;
  stock: number;
  brand?: string;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderItemDTO {
  productId: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  variant?: string;
  quantity: number;
}

export interface StatusHistoryEntry {
  status: OrderStatus;
  reason?: string;
  updatedBy?: string;
  updatedByRole?: UserRole | "SYSTEM";
  timestamp: string;
}

export interface OrderDTO {
  _id: string;
  orderNumber: string;
  userId: string;
  customerEmail?: string;
  customerName?: string;
  items: OrderItemDTO[];
  shippingAddress: ShippingAddress;
  paymentMethod: "COD";
  subtotal: number;
  shippingFee: number;
  total: number;
  status: OrderStatus;
  statusHistory: StatusHistoryEntry[];
  deliveredAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewDTO {
  _id: string;
  productId: string;
  userId: string;
  userName: string;
  userImage?: string | null;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ActionResult<T = void> {
  success: boolean;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string[]>;
  data?: T;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
