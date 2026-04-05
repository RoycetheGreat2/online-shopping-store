import { Suspense } from "react";

import { AuthFormShell } from "@/components/auth/auth-form-shell";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata = {
  title: "Create account — Lumen Vault",
};

function SignupFormFallback() {
  return <p className="text-center text-sm text-white/45">Loading…</p>;
}

export default function SignupPage() {
  return (
    <AuthFormShell
      title="Join the atelier"
      subtitle="Create a Lumen Vault account for reservations and future member-only releases."
    >
      <Suspense fallback={<SignupFormFallback />}>
        <SignupForm />
      </Suspense>
    </AuthFormShell>
  );
}
