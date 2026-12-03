import { interestOptions, orgSizeOptions } from "@/lib/validation";
import type { InquiryStatus } from "@/lib/inquiries";

export const statusLabels: Record<InquiryStatus, string> = {
  new: "New",
  replied: "Replied",
  closed: "Closed",
};

export const statusStyles: Record<InquiryStatus, string> = {
  new: "border-teal-700/30 bg-teal-50 text-teal-800",
  replied: "border-emerald-200 bg-emerald-50 text-emerald-800",
  closed: "border-slate-200 bg-slate-100 text-slate-700",
};

export function interestLabel(value: string): string {
  return interestOptions.find((o) => o.value === value)?.label ?? value;
}

export function orgSizeLabel(value: string): string | null {
  return orgSizeOptions.find((o) => o.value === value)?.label ?? null;
}

const dateFormat = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Manila",
});

export function formatDate(date: Date): string {
  return dateFormat.format(date);
}
