"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function credentials(formData: FormData) {
  return {
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  };
}

function back(message: string): never {
  redirect(`/login?message=${encodeURIComponent(message)}`);
}

async function client() {
  try {
    return await createClient();
  } catch (error) {
    back(error instanceof Error ? error.message : "Supabase settings ghalat hain.");
  }
}

export async function login(formData: FormData) {
  const supabase = await client();
  let message: string | null = null;
  try {
    const { error } = await supabase.auth.signInWithPassword(credentials(formData));
    if (error) message = error.message;
  } catch (error) {
    message = `Supabase se rabta nahi hua: ${error instanceof Error ? error.message : String(error)}`;
  }
  if (message) back(message);

  revalidatePath("/", "layout");
  redirect("/");
}

export async function signup(formData: FormData) {
  const supabase = await client();
  const origin = (await headers()).get("origin");
  let message: string | null = null;
  let hasSession = false;
  try {
    const { data, error } = await supabase.auth.signUp({
      ...credentials(formData),
      options: { emailRedirectTo: `${origin}/auth/confirm` },
    });
    if (error) message = error.message;
    hasSession = Boolean(data.session);
  } catch (error) {
    message = `Supabase se rabta nahi hua: ${error instanceof Error ? error.message : String(error)}`;
  }
  if (message) back(message);

  // Email confirmation off in Supabase → session milta hai foran.
  if (hasSession) {
    revalidatePath("/", "layout");
    redirect("/");
  }
  back("Account ban gaya! Apni email check karein aur confirm link par click karein.");
}
