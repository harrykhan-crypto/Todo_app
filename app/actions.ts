"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// Row Level Security in supabase/schema.sql makes sure users only touch their own rows.

export async function addTodo(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;

  const supabase = await createClient();
  const { error } = await supabase.from("todos").insert({ title: title.slice(0, 500) });
  if (error) throw new Error(error.message);
  revalidatePath("/");
}

export async function toggleTodo(id: number, isComplete: boolean) {
  const supabase = await createClient();
  const { error } = await supabase.from("todos").update({ is_complete: isComplete }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/");
}

export async function deleteTodo(id: number) {
  const supabase = await createClient();
  const { error } = await supabase.from("todos").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/");
}
