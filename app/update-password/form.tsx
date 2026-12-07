"use client";

import Link from "next/link";
import { useActionState } from "react";
import { updatePassword, type AuthState } from "../login/actions";
import { Notice, PasswordInput } from "../login/ui";

export function UpdatePasswordForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(updatePassword, {});
  return (
    <form action={action} className="space-y-5">
      <label className="block space-y-1.5">
        <span className="text-sm font-medium">Naya password</span>
        <PasswordInput name="password" required minLength={6} autoComplete="new-password" />
      </label>
      <label className="block space-y-1.5">
        <span className="text-sm font-medium">Dobara likhein</span>
        <PasswordInput name="confirm" required minLength={6} autoComplete="new-password" />
      </label>
      <Notice error={state.error} message={state.message} />
      <button
        disabled={pending}
        className="w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Ruk jayein…" : "Password badlein"}
      </button>
      <p className="text-center text-sm">
        <Link href="/" className="text-blue-600 hover:underline dark:text-blue-400">
          ← Todos par wapas
        </Link>
      </p>
    </form>
  );
}
