import { apiGet, apiSend, ApiError } from "@/lib/api";

export type Me = {
  id: number;
  email: string;
  full_name: string;
  phone: string;
  company: string;
  inn: string;
  position: string;
  email_confirmed: boolean;
};

export type Address = {
  id: number;
  title: string;
  city: string;
  line: string;
  postal_code: string;
  is_default: boolean;
};

export async function fetchMe(): Promise<Me | null> {
  try {
    return await apiGet<Me>("/api/v1/me");
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      try {
        return await apiSend<Me>("/api/v1/auth/refresh", { method: "POST" });
      } catch {
        return null;
      }
    }
    throw error;
  }
}

export async function registerAccount(body: {
  email: string;
  password: string;
  full_name: string;
  phone: string;
  consent: boolean;
}): Promise<Me> {
  return apiSend<Me>("/api/v1/auth/register", { body });
}

export async function loginAccount(body: { email: string; password: string }): Promise<Me> {
  return apiSend<Me>("/api/v1/auth/login", { body });
}

export async function logoutAccount(): Promise<void> {
  await apiSend("/api/v1/auth/logout", { method: "POST" });
}

export async function confirmEmail(body: { uid: string; token: string }): Promise<Me> {
  return apiSend<Me>("/api/v1/auth/email/confirm", { body });
}

export async function requestPasswordReset(email: string): Promise<void> {
  await apiSend("/api/v1/auth/password/reset", { body: { email } });
}

export async function confirmPasswordReset(body: { uid: string; token: string; password: string }): Promise<void> {
  await apiSend("/api/v1/auth/password/reset/confirm", { body });
}

export async function patchMe(body: Partial<Me>): Promise<Me> {
  return apiSend<Me>("/api/v1/me", { method: "PATCH", body });
}

export async function changePassword(body: { current_password: string; new_password: string }): Promise<void> {
  await apiSend("/api/v1/me/password", { body });
}

export async function fetchAddresses(): Promise<Address[]> {
  return apiGet<Address[]>("/api/v1/me/addresses");
}

export async function createAddress(body: Omit<Address, "id">): Promise<Address> {
  return apiSend<Address>("/api/v1/me/addresses", { body });
}

export async function updateAddress(id: number, body: Omit<Address, "id">): Promise<Address> {
  return apiSend<Address>(`/api/v1/me/addresses/${id}`, { method: "PATCH", body });
}

export async function deleteAddress(id: number): Promise<void> {
  await apiSend(`/api/v1/me/addresses/${id}`, { method: "DELETE" });
}

export async function fetchOrders(): Promise<unknown[]> {
  return apiGet("/api/v1/orders");
}
