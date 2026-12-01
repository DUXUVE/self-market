const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api/v1";

export type User = {
  id: number;
  phone_number: string;
  name: string;
  city: string;
  avatar_link: string | null;
  description: string | null;
  balance_minutes: number;
  rating_average: number;
  reviews_count: number;
  total_hours_worked: number;
};

export type Category = { id: number; title: string };

export type Order = {
  id: number;
  type: boolean;
  category_id: number;
  title: string;
  description: string;
  price: number;
  city: string;
  user_id: number;
  contractor_id: number | null;
  desired_date: string | null;
  creation_date: string;
};

export type Service = {
  id: number;
  user_id: number;
  category_id: number;
  title: string;
  description: string;
  price: number;
};

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof URLSearchParams)) {
    headers.set("Content-Type", "application/json");
  }
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (!response.ok) {
    let message = "Не удалось выполнить запрос";
    try {
      const data = await response.json();
      message = typeof data.detail === "string" ? data.detail : message;
    } catch {
      // Ответ сервера может быть не в формате JSON.
    }
    throw new Error(message);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function register(data: {
  phone_number: string;
  password: string;
  name: string;
  city: string;
}) {
  return request<User>("/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function login(phone: string, password: string) {
  const body = new URLSearchParams({ username: phone, password });
  return request<{ access_token: string; token_type: string }>("/auth/login", {
    method: "POST",
    body,
  });
}

export function getMe(token: string) {
  return request<User>("/users/me", {}, token);
}

export function getCategories() {
  return request<Category[]>("/categories");
}

export function getOrders(city = "", categoryId = "") {
  const params = new URLSearchParams({ open_only: "true" });
  if (city.trim()) params.set("city", city.trim());
  if (categoryId) params.set("category_id", categoryId);
  return request<Order[]>(`/orders?${params.toString()}`);
}

export function getOrder(orderId: number) {
  return request<Order>(`/orders/${orderId}`);
}

export function createOrder(
  data: { type: boolean; category_id: number; title: string; description: string; price: number; city: string; desired_date: string | null },
  token: string,
) {
  return request<Order>("/orders", {
    method: "POST",
    body: JSON.stringify(data),
  }, token);
}

export function applyToOrder(orderId: number, token: string) {
  return request(`/orders/${orderId}/apply`, { method: "POST" }, token);
}

export function getServices(categoryId = "") {
  const params = new URLSearchParams();
  if (categoryId) params.set("category_id", categoryId);
  const query = params.toString();
  return request<Service[]>(`/services${query ? `?${query}` : ""}`);
}

export function createService(
  data: { category_id: number; title: string; description: string; price: number },
  token: string,
) {
  return request<Service>("/services", {
    method: "POST",
    body: JSON.stringify(data),
  }, token);
}

export function updateMe(
  data: { name: string; city: string; description: string },
  token: string,
) {
  return request<User>("/users/me", {
    method: "PATCH",
    body: JSON.stringify(data),
  }, token);
}


export type Chat = { id: number; order_id: number; sender_id: number };
export type ChatMessage = { id: number; message_text: string; user_id: number; chat_id: number };

export function getChats(token: string) {
  return request<Chat[]>("/chats", {}, token);
}

export function getChatMessages(chatId: number, token: string) {
  return request<ChatMessage[]>(`/chats/${chatId}/messages`, {}, token);
}

export function sendChatMessage(chatId: number, messageText: string, token: string) {
  return request<ChatMessage>(`/chats/${chatId}/messages`, {
    method: "POST",
    body: JSON.stringify({ message_text: messageText }),
  }, token);
}


export type WalletOperation = {
  id: number;
  sender_id: number;
  user_id: number;
  order_id: number;
  hours_amount: number;
  status: string;
  created_at: string;
  sender_name: string;
  receiver_name: string;
  order_title: string;
};

export function getWalletOperations(token: string) {
  return request<WalletOperation[]>("/wallet/operations", {}, token);
}


export type PublicUser = {
  id: number;
  name: string;
  city: string;
  avatar_link: string | null;
  description: string | null;
  rating_average: number;
  reviews_count: number;
  total_hours_worked: number;
  first_service: { id: number; title: string; category_id: number; price: number } | null;
};

export type Review = {
  id: number;
  comment: string | null;
  rate: number;
  user_id: number;
  reviewer_id: number | null;
  order_id: number | null;
};

export function getPublicUser(userId: number, token: string) {
  return request<PublicUser>(`/users/${userId}`, {}, token);
}

export function getUserReviews(userId: number) {
  return request<Review[]>(`/reviews/users/${userId}`);
}

export function createReview(orderId: number, rate: number, comment: string, token: string) {
  return request<Review>(`/reviews/orders/${orderId}`, {
    method: "POST",
    body: JSON.stringify({ rate, comment: comment.trim() || null }),
  }, token);
}


export function acceptOrder(orderId: number, token: string) {
  return request<Order>(`/orders/${orderId}/accept`, { method: "POST" }, token);
}

export function completeOrder(orderId: number, token: string) {
  return request<Order>(`/orders/${orderId}/complete`, { method: "POST" }, token);
}

export function confirmOrder(orderId: number, token: string) {
  return request<Order>(`/orders/${orderId}/confirm`, { method: "POST" }, token);
}


export function searchHelpers(filters: { city: string; category_id: string; min_rating: string }, token: string) {
  const params = new URLSearchParams();
  if (filters.city.trim()) params.set("city", filters.city.trim());
  if (filters.category_id) params.set("category_id", filters.category_id);
  if (filters.min_rating) params.set("min_rating", filters.min_rating);
  return request<PublicUser[]>(`/users/search?${params.toString()}`, {}, token);
}

export function getUserServices(userId: number) {
  return request<Service[]>(`/services?user_id=${userId}`);
}
