"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { authenticate, type AuthState } from "./actions";
import { inputClass, Notice, PasswordInput } from "./ui";

export function LoginForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(authenticate, {});
  const [intent, setIntent] = useState<"login" | "signup">("login");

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

      <div className="space-y-1.5">
        <div className="flex items-baseline justify-between">
          <label htmlFor="password" className="text-sm font-medium">
            Password
          </label>
          <Link href="/forgot-password" className="text-xs text-blue-600 hover:underline dark:text-blue-400">
            Password bhool gaye?
          </Link>
        </div>
        <PasswordInput
          id="password"
          name="password"
          required
          minLength={6}
          autoComplete={intent === "signup" ? "new-password" : "current-password"}
        />
        <p className="text-xs text-neutral-500">Kam az kam 6 characters.</p>
      </div>

      <Notice error={state.error} message={state.message} />

      <div className="flex gap-3">
        <button
          name="intent"
          value="login"
          onClick={() => setIntent("login")}
          disabled={pending}
          className="flex-1 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60"
        >
          {pending && intent === "login" ? "Ruk jayein…" : "Log in"}
        </button>
        <button
          name="intent"
          value="signup"
          onClick={() => setIntent("signup")}
          disabled={pending}
          className="flex-1 rounded-lg border border-black/15 px-4 py-2 font-medium hover:bg-neutral-50 disabled:cursor-wait disabled:opacity-60 dark:border-white/15 dark:hover:bg-neutral-800"
        >
          {pending && intent === "signup" ? "Ruk jayein…" : "Sign up"}
        </button>
      </div>
      <p className="text-center text-xs text-neutral-500">Naye hain? Email aur password likh kar Sign up dabayein.</p>
    </form>
  );
}
