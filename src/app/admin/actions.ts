"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import {
  ADMIN_COOKIE,
  checkPassword,
  createSessionToken,
  getAdminConfig,
  requireAdmin,
  sessionCookieOptions,
} from "@/lib/admin-auth";
import { getInquiryStore, INQUIRY_STATUSES, type InquiryStatus } from "@/lib/inquiries";
import { getRateLimiter } from "@/lib/rate-limit";

export type LoginState = { error: string | null };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const config = getAdminConfig();
  if (!config) return { error: "The admin area is not configured yet." };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  try {
    const limit = await getRateLimiter()(`admin-login:${ip}`);
    if (!limit.allowed) return { error: "Too many attempts. Please wait a few minutes and try again." };
  } catch {
    return { error: "Sign-in is temporarily unavailable. Please try again later." };
  }

  const password = formData.get("password");
  if (typeof password !== "string" || !checkPassword(password, config)) {
    return { error: "That password is not correct." };
  }

  (await cookies()).set(ADMIN_COOKIE, createSessionToken(config.secret), sessionCookieOptions());
  redirect("/admin");
}

export async function logout(): Promise<void> {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: "/admin" });
  redirect("/admin/login");
}

function readId(formData: FormData): string {
  const id = formData.get("id");
  return typeof id === "string" ? id : "";
}

export async function updateStatus(formData: FormData): Promise<void> {
  await requireAdmin();
  const store = getInquiryStore();
  const status = formData.get("status");
  if (!store || typeof status !== "string" || !INQUIRY_STATUSES.includes(status as InquiryStatus)) return;
  await store.setStatus(readId(formData), status as InquiryStatus);
  refresh();
}

export async function deleteInquiry(formData: FormData): Promise<void> {
  await requireAdmin();
  const store = getInquiryStore();
  if (!store) return;
  await store.remove(readId(formData));
  redirect("/admin?deleted=1");
}
