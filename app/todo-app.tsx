"use client";

import { useOptimistic, useState, useSyncExternalStore, useTransition } from "react";
import { addTodo, clearCompleted, deleteTodo, updateTodo, type Result } from "./actions";

export type Todo = {
  id: number;
  title: string;
  is_complete: boolean;
  due_date: string | null;
  pending?: boolean;
};

type Change =
  | { type: "add"; todo: Todo }
  | { type: "update"; id: number; patch: Partial<Todo> }
  | { type: "delete"; id: number }
  | { type: "clear" };

function apply(todos: Todo[], change: Change): Todo[] {
  switch (change.type) {
    case "add":
      return [...todos, change.todo];
    case "update":
      return todos.map((t) => (t.id === change.id ? { ...t, ...change.patch, pending: true } : t));
    case "delete":
      return todos.filter((t) => t.id !== change.id);
    case "clear":
      return todos.filter((t) => !t.is_complete);
  }
}

const FILTERS = { all: "Sab", active: "Baqi", done: "Mukammal" } as const;
type Filter = keyof typeof FILTERS;

// Today's date in the user's own timezone; null on the server so the first render matches.
function localToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function useToday() {
  return useSyncExternalStore(
    () => () => {},
    localToday,
    () => null,
  );
}
function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00`);
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function TodoApp({ initialTodos }: { initialTodos: Todo[] }) {
  const [todos, change] = useOptimistic(initialTodos, apply);
  const [adding, startAdding] = useTransition();
  const [, startChange] = useTransition();
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [error, setError] = useState<string | null>(null);
  const today = useToday();

  function report(result: Result) {
    if (result.error) setError(result.error);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const text = title.trim();
    if (!text || adding) return;
    setError(null);
    const due = dueDate || null;
    startAdding(async () => {
      change({ type: "add", todo: { id: -Date.now(), title: text, is_complete: false, due_date: due, pending: true } });
      const result = await addTodo(text, due);
      if (result.error) {
        setError(result.error);
        setTitle(text); // give the text back so nothing is lost
      }
    });
    setTitle("");
    setDueDate("");
  }

  function update(id: number, patch: Partial<Todo>) {
    setError(null);
    startChange(async () => {
      change({ type: "update", id, patch });
      report(await updateTodo(id, patch));
    });
  }

  function remove(id: number) {
    setError(null);
    startChange(async () => {
      change({ type: "delete", id });
      report(await deleteTodo(id));
    });
  }

  function clearDone() {
    setError(null);
    startChange(async () => {
      change({ type: "clear" });
      report(await clearCompleted());
    });
  }

  const remaining = todos.filter((t) => !t.is_complete).length;
  const done = todos.length - remaining;
  const visible = todos.filter((t) =>
    filter === "all" ? true : filter === "active" ? !t.is_complete : t.is_complete,
  );

  return (
    <div>
      <form onSubmit={submit} className="mb-6 flex flex-col gap-2 sm:flex-row">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={500}
          placeholder="Naya kaam likhein…"
          aria-label="Naya todo"
          className="min-w-0 flex-1 rounded-lg border border-black/15 bg-transparent px-3 py-2 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 dark:border-white/15"
        />
        <div className="flex gap-2">
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            aria-label="Due date (optional)"
            title="Due date (optional)"
            className="flex-1 rounded-lg border border-black/15 bg-transparent px-3 py-2 text-sm text-neutral-500 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 sm:flex-none dark:border-white/15 dark:[color-scheme:dark]"
          />
          <button
            disabled={adding || !title.trim()}
            className="rounded-lg bg-blue-600 px-4 py-2 font-medium whitespace-nowrap text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {adding ? "Ruk jayein…" : "Add"}
          </button>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start justify-between gap-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300"
        >
          <span>{error}</span>
          <button onClick={() => setError(null)} aria-label="Band karein" className="font-bold">
            ✕
          </button>
        </div>
      )}

      {todos.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          <div role="tablist" aria-label="Filter" className="flex rounded-lg border border-black/10 p-0.5 dark:border-white/10">
            {(Object.keys(FILTERS) as Filter[]).map((key) => (
              <button
                key={key}
                role="tab"
                aria-selected={filter === key}
                onClick={() => setFilter(key)}
                className={`rounded-md px-3 py-1 ${
                  filter === key
                    ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                    : "text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
                }`}
              >
                {FILTERS[key]}
              </button>
            ))}
          </div>
          <span className="text-neutral-500">
            {remaining} baqi · {done} mukammal
          </span>
        </div>
      )}

      {todos.length === 0 ? (
        <p className="rounded-xl border border-dashed border-black/15 py-12 text-center text-neutral-500 dark:border-white/15">
          Abhi koi todo nahi. Upar se pehla add karein!
        </p>
      ) : visible.length === 0 ? (
        <p className="py-10 text-center text-neutral-500">
          {filter === "done" ? "Abhi koi kaam mukammal nahi hua." : "Sab kaam mukammal! 🎉"}
        </p>
      ) : (
        <ul className="divide-y divide-black/10 rounded-xl border border-black/10 dark:divide-white/10 dark:border-white/10">
          {visible.map((todo) => (
            <TodoRow
              key={todo.id}
              todo={todo}
              today={today}
              onUpdate={(patch) => update(todo.id, patch)}
              onDelete={() => remove(todo.id)}
            />
          ))}
        </ul>
      )}

      {done > 0 && (
        <div className="mt-3 text-right">
          <button onClick={clearDone} className="text-sm text-neutral-500 hover:text-red-600">
            Mukammal saaf karein ({done})
          </button>
        </div>
      )}
    </div>
  );
}

function TodoRow({
  todo,
  today,
  onUpdate,
  onDelete,
}: {
  todo: Todo;
  today: string | null;
  onUpdate: (patch: Partial<Todo>) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.title);
  const [draftDate, setDraftDate] = useState(todo.due_date ?? "");
  const saved = todo.id > 0; // optimistic rows have a temporary negative id

  function startEdit() {
    if (!saved) return;
    setDraft(todo.title);
    setDraftDate(todo.due_date ?? "");
    setEditing(true);
  }

  function save() {
    const text = draft.trim();
    if (!text) return;
    const patch: Partial<Todo> = {};
    if (text !== todo.title) patch.title = text;
    if ((draftDate || null) !== todo.due_date) patch.due_date = draftDate || null;
    if (Object.keys(patch).length) onUpdate(patch);
    setEditing(false);
  }

  if (editing) {
    return (
      <li className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center">
        <input
          autoFocus
          value={draft}
          maxLength={500}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") save();
            if (e.key === "Escape") setEditing(false);
          }}
          aria-label="Todo edit karein"
          className="min-w-0 flex-1 rounded-lg border border-blue-600 bg-transparent px-3 py-1.5 outline-none ring-2 ring-blue-600/20"
        />
        <div className="flex gap-2">
          <input
            type="date"
            value={draftDate}
            onChange={(e) => setDraftDate(e.target.value)}
            aria-label="Due date"
            className="flex-1 rounded-lg border border-black/15 bg-transparent px-2 py-1.5 text-sm sm:flex-none dark:border-white/15 dark:[color-scheme:dark]"
          />
          <button
            onClick={save}
            disabled={!draft.trim()}
            className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            Save
          </button>
          <button
            onClick={() => setEditing(false)}
            className="rounded-lg px-3 py-1.5 text-sm text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            Cancel
          </button>
        </div>
      </li>
    );
  }

  const overdue = Boolean(today && todo.due_date && !todo.is_complete && todo.due_date < today);
  const dueLabel = !todo.due_date
    ? null
    : today && todo.due_date === today
      ? "Aaj"
      : today && todo.due_date === addDays(today, 1)
        ? "Kal"
        : formatDate(todo.due_date);

  return (
    <li className={`group flex items-center gap-3 px-4 py-3 ${todo.pending ? "opacity-60" : ""}`}>
      <button
        onClick={() => saved && onUpdate({ is_complete: !todo.is_complete })}
        disabled={!saved}
        role="checkbox"
        aria-checked={todo.is_complete}
        aria-label={todo.is_complete ? "Mukammal nahi" : "Mukammal"}
        className={`flex size-5 shrink-0 items-center justify-center rounded border text-xs ${
          todo.is_complete
            ? "border-blue-600 bg-blue-600 text-white"
            : "border-black/30 hover:border-blue-600 dark:border-white/30"
        }`}
      >
        {todo.is_complete ? "✓" : ""}
      </button>

      <div className="min-w-0 flex-1" onDoubleClick={startEdit}>
        <p className={`break-words ${todo.is_complete ? "text-neutral-400 line-through" : ""}`}>{todo.title}</p>
        {dueLabel && (
          <p className={`mt-0.5 text-xs ${overdue ? "font-medium text-red-600 dark:text-red-400" : "text-neutral-500"}`}>
            📅 {dueLabel}
            {overdue && " · Overdue"}
          </p>
        )}
      </div>

      <div className="flex shrink-0 gap-1 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
        <button
          onClick={startEdit}
          disabled={!saved}
          aria-label={`Edit ${todo.title}`}
          className="rounded px-2 py-1 text-sm text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white"
        >
          ✎ Edit
        </button>
        <button
          onClick={onDelete}
          disabled={!saved}
          aria-label={`Delete ${todo.title}`}
          className="rounded px-2 py-1 text-sm text-neutral-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950"
        >
          Delete
        </button>
      </div>
    </li>
  );
}
