import { productStatusLabels, type ProductStatus } from "@/content/products";

export function StatusBadge({ status, label, dark = false }: { status?: ProductStatus; label?: string; dark?: boolean }) {
  const text = label ?? (status ? productStatusLabels[status] : "");
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
        dark ? "border-white/20 bg-white/5 text-slate-200" : "border-border bg-white text-muted"
      }`}
    >
      <span aria-hidden="true" className={`size-1.5 rounded-full ${dark ? "bg-light-blue" : "bg-blue"}`} />
      {text}
    </span>
  );
}
