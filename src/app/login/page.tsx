import { Suspense } from "react";

import { AuthFormShell } from "@/components/auth/auth-form-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata = {
  title: "Sign in — Lumen Vault",
};

function LoginFormFallback() {
  return <p className="text-center text-sm text-white/45">Loading…</p>;
}

export default function LoginPage() {
  return (
    <AuthFormShell
      title="Welcome back"
      subtitle="Sign in to manage your studio account and saved inquiries."
    >
      <Suspense fallback={<LoginFormFallback />}>
        <LoginForm />
      </Suspense>
    </AuthFormShell>
  );
}
