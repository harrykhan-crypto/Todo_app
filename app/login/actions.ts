"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { error?: string; message?: string; email?: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function friendly(message: string) {
  if (message === "Invalid login credentials") return "Email ya password ghalat hai. Naya account hai to pehle Sign up karein.";
  if (message === "Email not confirmed") return "Email abhi confirm nahi hui. Apni inbox (aur spam) mein Supabase ki email ka link kholein.";
  if (message === "User already registered") return "Is email ka account pehle se hai. Log in karein, ya “Password bhool gaye?” dabayein.";
  if (message.startsWith("For security purposes")) return "Thoda ruk jayein (ek minute) phir dobara try karein.";
  if (/rate limit/i.test(message)) return "Bohat zyada koshishein ho gayin. Thodi der baad dobara try karein.";
  return message;
}

async function origin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  return h.get("origin") ?? `${proto}://${host}`;
}

// One action for both buttons: the clicked button sends intent=login|signup.
export async function authenticate(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const intent = formData.get("intent") === "signup" ? "signup" : "login";
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!EMAIL.test(email)) return { email, error: "Sahi email likhein." };
  if (password.length < 6) return { email, error: "Password kam az kam 6 characters ka ho." };

  let signedIn = false;
  try {
    const supabase = await createClient();
    if (intent === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { email, error: friendly(error.message) };
      signedIn = true;
    } else {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${await origin()}/auth/confirm` },
      });
      if (error) return { email, error: friendly(error.message) };
      // Supabase hides whether an email is taken: an empty identities list means it already exists.
      if (data.user && data.user.identities?.length === 0) {
        return { email, error: friendly("User already registered") };
      }
      if (!data.session) {
        return { email, message: "Account ban gaya! Apni email (aur spam folder) check karein aur confirm link par click karein." };
      }
      signedIn = true;
    }
  } catch (error) {
    return { email, error: `Supabase se rabta nahi hua: ${error instanceof Error ? error.message : String(error)}` };
  }

  if (signedIn) {
    revalidatePath("/", "layout");
    redirect("/");
  }
  return { email };
}

export async function requestPasswordReset(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!EMAIL.test(email)) return { email, error: "Sahi email likhein." };

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${await origin()}/auth/confirm?next=/update-password`,
    });
    if (error) return { email, error: friendly(error.message) };
  } catch (error) {
    return { email, error: `Supabase se rabta nahi hua: ${error instanceof Error ? error.message : String(error)}` };
  }
  return {
    email,
    message: "Agar is email ka account hai to password badalne ka link bhej diya gaya hai. Inbox aur spam check karein.",
  };
}

export async function updatePassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password.length < 6) return { error: "Password kam az kam 6 characters ka ho." };
  if (password !== confirm) return { error: "Dono password ek jaise nahi hain." };

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      if (/different from the old/i.test(error.message)) return { error: "Naya password purane se alag hona chahiye." };
      return { error: friendly(error.message) };
    }
  } catch (error) {
    return { error: `Supabase se rabta nahi hua: ${error instanceof Error ? error.message : String(error)}` };
  }
  return { message: "Password badal gaya! ✅" };
}
