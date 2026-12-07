import { Suspense } from "react";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { login, signup } from "./actions";
import { SubmitButton } from "./submit-button";

export const metadata = { title: "Login · Todos" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  const env = getSupabaseEnv();
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <form className="w-full max-w-sm space-y-5 rounded-2xl border border-black/10 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-neutral-900">
        <div>
          <h1 className="text-2xl font-semibold">Todos</h1>
          <p className="mt-1 text-sm text-neutral-500">Email se login ya naya account banayein.</p>
        </div>

        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Email</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className="w-full rounded-lg border border-black/15 bg-transparent px-3 py-2 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 dark:border-white/15"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Password</span>
          <input
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete="current-password"
            className="w-full rounded-lg border border-black/15 bg-transparent px-3 py-2 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 dark:border-white/15"
          />
        </label>

        {!env.ok && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
            <strong>Setup error:</strong> {env.error} Vercel → Settings → Environment Variables theek karein, phir Redeploy karein.
          </p>
        )}

        <Suspense>
          <Message searchParams={searchParams} />
        </Suspense>

        <div className="flex gap-3">
          <SubmitButton
            formAction={login}
            className="flex-1 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
          >
            Log in
          </SubmitButton>
          <SubmitButton
            formAction={signup}
            className="flex-1 rounded-lg border border-black/15 px-4 py-2 font-medium hover:bg-neutral-50 dark:border-white/15 dark:hover:bg-neutral-800"
          >
            Sign up
          </SubmitButton>
        </div>
      </form>
    </main>
  );
}

async function Message({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const { message } = await searchParams;
  if (!message) return null;
  return (
    <p role="status" className="rounded-lg bg-neutral-100 px-3 py-2 text-sm dark:bg-neutral-800">
      {String(message)}
    </p>
  );
}
