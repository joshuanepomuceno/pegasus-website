"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/admin-session";
import { getInquiryStore, INQUIRY_STATUSES, type InquiryStatus } from "@/lib/inquiries";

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
  redirect("/admin/inquiries?deleted=1");
}
