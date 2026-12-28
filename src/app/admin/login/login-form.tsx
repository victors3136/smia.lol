"use client";

import { useActionState } from "react";
import { AdminFormError, AdminTextField } from "@/app/admin/form-controls";
import { signInAdmin } from "@/app/admin/actions";
import { INITIAL_ACTION_STATE } from "@/lib/action-state";
import { ButtonIcon } from "@/lib/button-icon";

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(signInAdmin, INITIAL_ACTION_STATE);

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
        <ButtonIcon className="icon-button__icon" name="arrow-right" />
      </button>
    </form>
  );
}