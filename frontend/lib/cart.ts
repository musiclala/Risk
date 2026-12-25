import { apiGet, apiSend } from "@/lib/api";

export type CartItem = {
  id: number;
  slug: string;
  name: string;
  vendor_code: string;
  quantity: number;
  price_on_request: boolean;
  image_url: string | null;
};

export type Cart = { count: number; items: CartItem[] };

export type OrderItem = {
  name: string;
  vendor_code: string;
  slug: string;
  quantity: number;
  price_on_request: boolean;
};

export type ShopOrder = {
  id: number;
  number: string;
  status: string;
  status_label: string;
  full_name: string;
  phone: string;
  email: string;
  company: string;
  address: string;
  comment: string;
  created_at: string;
  items: OrderItem[];
};

export type OrderDraft = {
  full_name: string;
  phone: string;
  email: string;
  company: string;
  address: string;
  comment: string;
  consent: boolean;
};

export function fetchCart(): Promise<Cart> {
  return apiGet<Cart>("/api/v1/cart");
}

export function addToCart(slug: string, quantity = 1): Promise<Cart> {
  return apiSend<Cart>("/api/v1/cart", { body: { slug, quantity } });
}

export function updateCartItem(id: number, quantity: number): Promise<Cart> {
  return apiSend<Cart>(`/api/v1/cart/items/${id}`, { method: "PATCH", body: { quantity } });
}

export function removeCartItem(id: number): Promise<Cart> {
  return apiSend<Cart>(`/api/v1/cart/items/${id}`, { method: "DELETE" });
}

export function placeOrder(draft: OrderDraft, idempotencyKey: string): Promise<ShopOrder> {
  return apiSend<ShopOrder>("/api/v1/orders", {
    body: draft,
    headers: { "Idempotency-Key": idempotencyKey },
  });
}

export function fetchOrders(): Promise<ShopOrder[]> {
  return apiGet<ShopOrder[]>("/api/v1/orders");
}

export function fetchOrder(id: number): Promise<ShopOrder> {
  return apiGet<ShopOrder>(`/api/v1/orders/${id}`);
}

export function repeatOrder(id: number): Promise<Cart> {
  return apiSend<Cart>(`/api/v1/orders/${id}/repeat`);
}

export function sendFeedback(body: {
  name: string;
  email: string;
  phone: string;
  message: string;
  consent: boolean;
  website?: string;
}): Promise<{ detail: string }> {
  return apiSend("/api/v1/feedback", { body });
}

export function sendCallback(body: {
  name: string;
  phone: string;
  comment: string;
  consent: boolean;
  website?: string;
}): Promise<{ detail: string }> {
  return apiSend("/api/v1/callback", { body });
}
