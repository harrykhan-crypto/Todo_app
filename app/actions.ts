"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// Row Level Security in supabase/schema.sql makes sure users only touch their own rows.

export type Result = { error?: string };

type Patch = { title?: string; is_complete?: boolean; due_date?: string | null };

const DATE = /^\d{4}-\d{2}-\d{2}$/;

function cleanTitle(value: unknown) {
  const title = String(value ?? "").trim();
  if (!title) return { error: "Todo khali nahi ho sakta." };
  if (title.length > 500) return { error: "Todo 500 characters se lamba nahi ho sakta." };
  return { title };
}

function cleanDate(value: unknown) {
  if (value === null || value === undefined || value === "") return { date: null };
  const date = String(value);
  return DATE.test(date) ? { date } : { error: "Date sahi nahi hai." };
}

function friendly(message: string) {
  if (message.includes("due_date")) {
    return "Database update baqi hai: Supabase SQL Editor mein supabase/migrations/002_due_date.sql chalayein.";
  }
  if (message.includes("permission denied")) {
    return "Database permission baqi hai: Supabase SQL Editor mein supabase/migrations/002_due_date.sql chalayein.";
  }
  return message;
}

async function signedInClient() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims ? supabase : null;
}

async function run(work: (supabase: Awaited<ReturnType<typeof createClient>>) => PromiseLike<{ error: { message: string } | null }>): Promise<Result> {
  try {
    const supabase = await signedInClient();
    if (!supabase) return { error: "Aap logged out ho gaye hain. Page refresh kar ke dobara login karein." };
    const { error } = await work(supabase);
    if (error) return { error: friendly(error.message) };
    revalidatePath("/");
    return {};
  } catch (error) {
    return { error: `Kuch ghalat ho gaya: ${error instanceof Error ? error.message : String(error)}` };
  }
}

export async function addTodo(title: string, dueDate: string | null): Promise<Result> {
  const t = cleanTitle(title);
  if (t.error) return t;
  const d = cleanDate(dueDate);
  if (d.error) return d;

  const row: Record<string, unknown> = { title: t.title };
  if (d.date) row.due_date = d.date;
  return run((supabase) => supabase.from("todos").insert(row));
}

export async function updateTodo(id: number, patch: Patch): Promise<Result> {
  const update: Record<string, unknown> = {};
  if (patch.title !== undefined) {
    const t = cleanTitle(patch.title);
    if (t.error) return t;
    update.title = t.title;
  }
  if (patch.is_complete !== undefined) update.is_complete = Boolean(patch.is_complete);
  if (patch.due_date !== undefined) {
    const d = cleanDate(patch.due_date);
    if (d.error) return d;
    update.due_date = d.date;
  }
  if (Object.keys(update).length === 0) return {};
  return run((supabase) => supabase.from("todos").update(update).eq("id", id));
}

export async function deleteTodo(id: number): Promise<Result> {
  return run((supabase) => supabase.from("todos").delete().eq("id", id));
}

export async function clearCompleted(): Promise<Result> {
  return run((supabase) => supabase.from("todos").delete().eq("is_complete", true));
}
