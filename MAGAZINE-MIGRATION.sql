-- KORSH MAGAZINE — database foundation
-- Safe migration: adds columns/tables and a private PDF bucket.
-- Does not delete or rename existing tables, columns, rows, or policies.

begin;

-- 1) Extend the existing Magazine table.
alter table public.magazines enable row level security;

alter table public.magazines
  add column if not exists description text,
  add column if not exists pdf_path text,
  add column if not exists published_at timestamptz,
  add column if not exists expires_at timestamptz,
  add column if not exists status text not null default 'draft',
  add column if not exists updated_at timestamptz not null default now();

-- Keep status values predictable.
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.magazines'::regclass
      and conname = 'magazines_status_check'
  ) then
    alter table public.magazines
      add constraint magazines_status_check
      check (status in ('draft', 'published', 'archived'));
  end if;
end $$;

create index if not exists magazines_status_expiry_idx
  on public.magazines (status, expires_at);

-- 2) A saved item is only a reference to an edition, never a PDF copy.
create table if not exists public.saved_magazines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  magazine_id uuid not null references public.magazines(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint saved_magazines_user_magazine_unique unique (user_id, magazine_id)
);

create index if not exists saved_magazines_user_created_idx
  on public.saved_magazines (user_id, created_at desc);

alter table public.saved_magazines enable row level security;

drop policy if exists "Audience read own saved magazines" on public.saved_magazines;
create policy "Audience read own saved magazines"
  on public.saved_magazines
  for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "Audience save active magazines" on public.saved_magazines;
create policy "Audience save active magazines"
  on public.saved_magazines
  for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1
      from public.magazines m
      where m.id = magazine_id
        and m.status = 'published'
        and m.published_at is not null
        and m.published_at <= now()
        and (m.expires_at is null or m.expires_at > now())
        and m.pdf_path is not null
    )
  );

drop policy if exists "Audience remove own saved magazines" on public.saved_magazines;
create policy "Audience remove own saved magazines"
  on public.saved_magazines
  for delete
  to authenticated
  using (user_id = auth.uid());

-- 3) Private bucket: the PDF cannot be fetched through a permanent public URL.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'magazines-private',
  'magazines-private',
  false,
  52428800,
  array['application/pdf']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Only the KORSH admin can upload, replace, or remove magazine PDFs.
drop policy if exists "KORSH admin upload magazine PDFs" on storage.objects;
create policy "KORSH admin upload magazine PDFs"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'magazines-private'
    and (auth.jwt() ->> 'email') = 'contact.korsh@gmail.com'
  );

drop policy if exists "KORSH admin update magazine PDFs" on storage.objects;
create policy "KORSH admin update magazine PDFs"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'magazines-private'
    and (auth.jwt() ->> 'email') = 'contact.korsh@gmail.com'
  )
  with check (
    bucket_id = 'magazines-private'
    and (auth.jwt() ->> 'email') = 'contact.korsh@gmail.com'
  );

drop policy if exists "KORSH admin delete magazine PDFs" on storage.objects;
create policy "KORSH admin delete magazine PDFs"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'magazines-private'
    and (auth.jwt() ->> 'email') = 'contact.korsh@gmail.com'
  );

-- Audience access is issued by the magazine-access Edge Function only.
-- It validates the logged-in user and permits downloads after the first year,
-- while blocking online reading after the first year. Service role signs URLs.
-- Do not add a public SELECT policy to this private bucket.

commit;

-- Notes:
-- * Existing public SELECT access to public.magazines is preserved.
-- * Cover images can continue using the existing public editorial bucket.
-- * PDFs remain in the PRIVATE bucket; no scheduled expiry deletion is used.
-- * Deploy supabase/functions/magazine-access with server-side secrets.
