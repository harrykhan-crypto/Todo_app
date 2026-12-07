# Todo App — Next.js + Supabase, Vercel par

Email/password login (Supabase Auth) ke saath todo app. Har user sirf apni todos dekh sakta hai (Row Level Security).

**Features:** sign up / log in / log out, password bhool gaye (email link), password badalna, todo add / edit / mukammal / delete,
due date (Aaj, Kal, Overdue), filters (Sab / Baqi / Mukammal), "Mukammal saaf karein", foran update hone wali UI, mobile aur dark mode.

## 1. Supabase setup
1. [supabase.com](https://supabase.com) par naya project banayein.
2. **SQL Editor** kholein, `supabase/schema.sql` ka sara code paste karke **Run** karein.
3. **Project Settings → API Keys** se `Project URL` aur `Publishable key` copy karein.

> **Pehle se table bana chuke hain?** Sirf `supabase/migrations/002_due_date.sql` chala dein (due date column + permissions).

## 2. Local par chalana
```bash
cp .env.example .env.local   # dono values bhar dein
npm install
npm run dev
```
http://localhost:3000 kholein.

## 3. Vercel par deploy
1. Ye repo GitHub par push karein, phir [vercel.com/new](https://vercel.com/new) par import karein (Framework: Next.js, baqi default).
2. **Environment Variables** mein add karein:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
3. **Deploy** dabayein.
4. Supabase → **Authentication → URL Configuration**:
   - **Site URL**: `https://your-app.vercel.app`
   - **Redirect URLs** mein: `https://your-app.vercel.app/**` (aur local ke liye `http://localhost:3000/**`)

Is ke baghair signup ki confirmation email ka link localhost par chala jayega.

## Files
- `proxy.ts` — har request par Supabase session refresh, login ke baghair `/login` par bhejta hai
- `lib/supabase/` — browser aur server clients
- `app/login/` — login / signup
- `app/auth/confirm` — email confirmation link handle karta hai
- `app/forgot-password`, `app/update-password` — password reset
- `app/page.tsx`, `app/todo-app.tsx`, `app/actions.ts` — todos (add, edit, done, delete, filters, due date)
- `supabase/schema.sql` — table + RLS policies
