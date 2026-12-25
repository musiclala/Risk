import { apiGet } from "@/lib/api";

export type PublicSettings = {
  phone: string;
  email: string;
  whatsapp_url: string;
  telegram_url: string;
  metrika_id: string;
  metrika_enabled: boolean;
};

export const EMPTY_SETTINGS: PublicSettings = {
  phone: "",
  email: "",
  whatsapp_url: "",
  telegram_url: "",
  metrika_id: "",
  metrika_enabled: false,
};

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export async function fetchSettings(): Promise<PublicSettings> {
  try {
    return await apiGet<PublicSettings>("/api/v1/settings", {
      server: true,
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
  } catch {
    return EMPTY_SETTINGS;
  }
}
