// Reads and checks the Supabase settings, so a bad value shows a clear message instead of a crash.
// NEXT_PUBLIC_ values are baked in at build time: after changing them in Vercel, redeploy.

export type SupabaseEnv =
  | { ok: true; url: string; key: string }
  | { ok: false; error: string };

export function getSupabaseEnv(): SupabaseEnv {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  const key = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "").trim();

  if (!url) return { ok: false, error: "NEXT_PUBLIC_SUPABASE_URL khali hai." };
  if (!key) return { ok: false, error: "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY khali hai." };

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.hostname !== "localhost" && parsed.hostname !== "127.0.0.1") {
      return { ok: false, error: "NEXT_PUBLIC_SUPABASE_URL https:// se shuru hona chahiye." };
    }
  } catch {
    return {
      ok: false,
      error: "NEXT_PUBLIC_SUPABASE_URL sahi URL nahi hai. Aisa hona chahiye: https://xxxx.supabase.co",
    };
  }

  if (/[^\x21-\x7e]/.test(key)) {
    return {
      ok: false,
      error:
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY mein ghalat characters hain (jaise ••• ya space). Supabase se copy icon se dobara copy karein.",
    };
  }
  if (key.startsWith("sb_secret_")) {
    return {
      ok: false,
      error: "Ye secret key hai! NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY mein sb_publishable_... wali key daalein.",
    };
  }

  return { ok: true, url: url.replace(/\/+$/, ""), key };
}
