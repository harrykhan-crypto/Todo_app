-- Run once in Supabase → SQL Editor (only if you created the table before this file existed).
alter table public.todos add column if not exists due_date date;
grant select, insert, update, delete on table public.todos to authenticated;
