import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { TodoApp, type Todo } from "./todo-app";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-4 py-10 sm:py-14">
      <Suspense fallback={<p className="text-neutral-500">Loading…</p>}>
        <Todos />
      </Suspense>
    </main>
  );
}

async function Todos() {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims) redirect("/login");

  // select * so the page still loads if the due_date migration hasn't been run yet
  const { data, error } = await supabase.from("todos").select("*").order("created_at", { ascending: true });

  const todos: Todo[] = (data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    is_complete: row.is_complete,
    due_date: row.due_date ?? null,
  }));

  return (
    <>
      <header className="mb-8 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-semibold">Meri Todos</h1>
          <p className="mt-1 truncate text-sm text-neutral-500">{String(claims.claims.email ?? "")}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/update-password"
            className="rounded-lg px-3 py-1.5 text-sm text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white"
          >
            Password
          </Link>
          <form action="/auth/signout" method="post">
            <button className="rounded-lg border border-black/15 px-3 py-1.5 text-sm hover:bg-neutral-50 dark:border-white/15 dark:hover:bg-neutral-800">
              Log out
            </button>
          </form>
        </div>
      </header>

      {error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          Todos load nahi huin: {error.message}. Supabase SQL Editor mein <code>supabase/schema.sql</code> chalaya hai?
        </p>
      ) : (
        <TodoApp initialTodos={todos} />
      )}
    </>
  );
}
