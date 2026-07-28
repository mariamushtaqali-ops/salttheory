-- Decision Tools: free downloadable resources (PDFs, templates, etc.)
-- shown publicly on the homepage under the "Decision Tools" section,
-- and manageable from /admin.

create table if not exists public.decision_tools (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  description  text,
  file_url     text not null,
  file_name    text not null,
  published    boolean not null default true,
  sort_order   int not null default 0,
  created_at   timestamptz not null default now()
);

alter table public.decision_tools enable row level security;

-- Anyone (including anonymous visitors) can see published tools
create policy "Anyone can read published decision tools"
  on public.decision_tools for select
  using (published = true);

-- Admins can create/update/delete/read everything (including unpublished)
create policy "Admins manage decision tools"
  on public.decision_tools for all
  using (exists (
    select 1 from public.profiles where id = auth.uid() and is_admin = true
  ))
  with check (exists (
    select 1 from public.profiles where id = auth.uid() and is_admin = true
  ));
