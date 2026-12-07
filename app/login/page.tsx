import { Suspense } from "react";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { LoginForm } from "./login-form";
import { Card, Notice } from "./ui";

export const metadata = { title: "Login · Todos" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  const env = getSupabaseEnv();

  return (
    <Card title="Todos" subtitle="Email se login ya naya account banayein.">
      {!env.ok && (
        <Notice
          error={`Setup error: ${env.error} Vercel → Settings → Environment Variables theek karein, phir Redeploy karein.`}
        />
      )}
      <Suspense>
        <Message searchParams={searchParams} />
      </Suspense>
      <LoginForm />
    </Card>
  );
}

// Messages from links, e.g. an expired confirmation link.
async function Message({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const { message } = await searchParams;
  return message ? <Notice error={String(message)} /> : null;
}
