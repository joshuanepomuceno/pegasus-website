import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAdminConfig, isAdmin } from "@/lib/admin-auth";
import { LoginForm } from "@/components/admin/login-form";

export const metadata = { title: "Admin sign in" };

async function LoginGate() {
  if (!getAdminConfig()) {
    return (
      <p className="leading-relaxed text-muted">
        The admin area is not configured. Set <code>ADMIN_PASSWORD</code> and <code>ADMIN_SESSION_SECRET</code> (32+
        characters) in the deployment&apos;s environment variables, then redeploy.
      </p>
    );
  }
  if (await isAdmin()) redirect("/admin");
  return <LoginForm />;
}

export default function AdminLoginPage() {
  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-3xl font-semibold tracking-tight text-ink">Inquiry inbox</h1>
      <p className="mt-2 text-muted">Sign in to read website inquiries.</p>
      <div className="mt-8 rounded-[var(--radius-card)] border border-border bg-white p-6">
        <Suspense fallback={<p className="text-muted">Loading…</p>}>
          <LoginGate />
        </Suspense>
      </div>
    </div>
  );
}
