"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordReset, type AuthState } from "../login/actions";
import { inputClass, Notice } from "../login/ui";

export function ForgotForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(requestPasswordReset, {});
  return (
    <form action={action} className="space-y-5">
      <label className="block space-y-1.5">
        <span className="text-sm font-medium">Email</span>
        <input
          key={state.email}
          name="email"
          type="email"
          required
          autoComplete="email"
          defaultValue={state.email}
          className={inputClass}
        />
      </label>
      <Notice error={state.error} message={state.message} />
      <button
        disabled={pending}
        className="w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Ruk jayein…" : "Link bhejein"}
      </button>
      <p className="text-center text-sm">
        <Link href="/login" className="text-blue-600 hover:underline dark:text-blue-400">
          ← Login par wapas
        </Link>
      </p>
    </form>
  );
}
