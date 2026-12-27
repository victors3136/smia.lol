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
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none transition placeholder:text-[#929890] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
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
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none transition placeholder:text-[#929890] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
          id="admin-password"
          name="password"
          placeholder="Your password"
          required
          type="password"
        />
      </div>

      {state.error && (
        <p aria-live="polite" className="rounded-xl bg-red-50 px-4 py-3 text-sm leading-5 text-red-800" role="alert">
          {state.error}
        </p>
      )}

      <button
        className="flex w-full items-center justify-center rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#244b39] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-65"
        disabled={isPending}
        type="submit"
      >
        {isPending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}