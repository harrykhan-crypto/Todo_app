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

export async function login(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(credentials(formData));
  if (error) back(error.message);

  revalidatePath("/", "layout");
  redirect("/");
}

export async function signup(formData: FormData) {
  const supabase = await createClient();
  const origin = (await headers()).get("origin");
  const { data, error } = await supabase.auth.signUp({
    ...credentials(formData),
    options: { emailRedirectTo: `${origin}/auth/confirm` },
  });
  if (error) back(error.message);

  // Email confirmation off in Supabase → session milta hai foran.
  if (data.session) {
    revalidatePath("/", "layout");
    redirect("/");
  }
  back("Account ban gaya! Apni email check karein aur confirm link par click karein.");
}
