"use client";

import { useActionState } from "react";
import { signInAdmin } from "@/app/admin/actions";

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(signInAdmin, { error: null });

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <div>
        <label className="mb-2 block text-sm font-medium" htmlFor="admin-username">
          Username
        </label>
        <input
          autoComplete="username"
          className="admin-field w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
          id="admin-username"
          name="username"
          placeholder="Your username"
          required
          type="text"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium" htmlFor="admin-password">
          Password
        </label>
        <input
          autoComplete="current-password"
          className="admin-field w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
          id="admin-password"
          name="password"
          placeholder="Your password"
          required
          type="password"
        />
      </div>

      {state.error && (
        <p aria-live="polite" className="admin-error rounded-xl border px-4 py-3 text-sm leading-5" role="alert">
          {state.error}
        </p>
      )}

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