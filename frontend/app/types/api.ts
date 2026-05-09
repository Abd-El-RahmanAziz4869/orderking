export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export interface Restaurant {
  id: string;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  address?: string | null;
  isOpen: boolean;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  description?: string | null;
  category: string;
  priceCents: number;
  imageUrl?: string | null;
  isAvailable: boolean;
  restaurant?: Pick<Restaurant, 'id' | 'name'>;
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  quantity: number;
  unitPriceCents: number;
  nameSnapshot: string;
  menuItem?: { id: string; name: string; imageUrl?: string | null };
}

export interface Order {
  id: string;
  restaurantId: string;
  userId?: string | null;
  customerName: string;
  customerPhone: string;
  address: string;
  notes?: string | null;
  status: OrderStatus;
  totalCents: number;
  paymentRef?: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  restaurant?: Pick<Restaurant, 'id' | 'name' | 'address'>;
}

export interface CreateOrderPayload {
  restaurantId: string;
  customerName: string;
  customerPhone: string;
  address: string;
  notes?: string;
  items: { menuItemId: string; quantity: number }[];
}
