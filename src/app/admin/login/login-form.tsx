"use client";

import { useActionState } from "react";
import { AdminFormError, AdminTextField } from "@/app/admin/form-controls";
import { signInAdmin } from "@/app/admin/actions";

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(signInAdmin, { error: null });

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <AdminTextField
        autoComplete="username"
        id="admin-username"
        label="Username"
        name="username"
        required
        type="text"
      />
      <AdminTextField
        autoComplete="current-password"
        id="admin-password"
        label="Password"
        name="password"
        required
        type="password"
      />

      {state.error && <AdminFormError message={state.error} />}

      <button
        className="flat-button admin-primary-button w-full justify-center gap-2 py-3 text-sm font-semibold"
        disabled={isPending}
        type="submit"
      >
        {isPending ? "Signing in…" : "Sign in"}
        <svg aria-hidden="true" className="icon-button__icon" fill="none" viewBox="0 0 24 24">
          <path d="M5 12h13m-5-5 5 5-5 5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
        </svg>
      </button>
    </form>
  );
}