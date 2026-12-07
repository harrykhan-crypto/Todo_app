import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { addTodo, deleteTodo, toggleTodo } from "./actions";

type Todo = { id: number; title: string; is_complete: boolean };

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-4 py-12">
      <Suspense fallback={<p className="text-neutral-500">Loading…</p>}>
        <TodoApp />
      </Suspense>
    </main>
  );
}

async function TodoApp() {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims) redirect("/login");

  const { data: todos, error } = await supabase
    .from("todos")
    .select("id, title, is_complete")
    .order("created_at", { ascending: true })
    .returns<Todo[]>();

  const remaining = todos?.filter((t) => !t.is_complete).length ?? 0;

  return (
    <>
      <header className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Meri Todos</h1>
          <p className="mt-1 text-sm text-neutral-500">{String(claims.claims.email ?? "")}</p>
        </div>
        <form action="/auth/signout" method="post">
          <button className="rounded-lg border border-black/15 px-3 py-1.5 text-sm hover:bg-neutral-50 dark:border-white/15 dark:hover:bg-neutral-800">
            Log out
          </button>
        </form>
      </header>

      <form action={addTodo} className="mb-6 flex gap-2">
        <input
          name="title"
          required
          maxLength={500}
          placeholder="Naya kaam likhein…"
          aria-label="New todo"
          className="flex-1 rounded-lg border border-black/15 bg-transparent px-3 py-2 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 dark:border-white/15"
        />
        <button className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700">
          Add
        </button>
      </form>

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          Todos load nahi huin: {error.message}. Kya aap ne supabase/schema.sql chalaya hai?
        </p>
      )}

      {todos && todos.length === 0 && (
        <p className="py-10 text-center text-neutral-500">Abhi koi todo nahi. Upar se pehla add karein!</p>
      )}

      <ul className="divide-y divide-black/10 rounded-xl border border-black/10 dark:divide-white/10 dark:border-white/10">
        {todos?.map((todo) => (
          <li key={todo.id} className="flex items-center gap-3 px-4 py-3">
            <form action={toggleTodo.bind(null, todo.id, !todo.is_complete)}>
              <button
                aria-label={todo.is_complete ? "Mark as not done" : "Mark as done"}
                className={`flex size-5 items-center justify-center rounded border text-xs ${
                  todo.is_complete
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-black/30 dark:border-white/30"
                }`}
              >
                {todo.is_complete ? "✓" : ""}
              </button>
            </form>
            <span className={`flex-1 break-words ${todo.is_complete ? "text-neutral-400 line-through" : ""}`}>
              {todo.title}
            </span>
            <form action={deleteTodo.bind(null, todo.id)}>
              <button
                aria-label={`Delete ${todo.title}`}
                className="rounded px-2 py-1 text-sm text-neutral-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950"
              >
                Delete
              </button>
            </form>
          </li>
        ))}
      </ul>

      {todos && todos.length > 0 && (
        <p className="mt-3 text-sm text-neutral-500">{remaining} baqi</p>
      )}
    </>
  );
}
