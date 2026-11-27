create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'USER' check (role in ('USER', 'ADMIN')),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.video_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  surah_number integer not null check (surah_number between 1 and 114),
  ayah_number integer check (ayah_number is null or ayah_number between 1 and 286),
  youtube_url text not null,
  youtube_video_id text not null,
  description text not null,
  status text not null default 'PENDING' check (status in ('PENDING', 'APPROVED', 'REJECTED')),
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.video_requests
  add column if not exists description text not null default 'Eski video önerisi';

update public.video_requests
set description = 'Eski video önerisi'
where description is null or char_length(btrim(description)) = 0;

alter table public.video_requests
  alter column description set not null,
  alter column description drop default;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'video_requests_description_length'
      and conrelid = 'public.video_requests'::regclass
  ) then
    alter table public.video_requests
      add constraint video_requests_description_length
      check (char_length(btrim(description)) between 1 and 500);
  end if;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role)
  values (new.id, 'USER')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;

alter table public.profiles enable row level security;
alter table public.video_requests enable row level security;

grant usage on schema public to anon, authenticated;

revoke all on public.profiles from public, anon, authenticated;
grant select on public.profiles to authenticated;

revoke all on public.video_requests from public, anon, authenticated;
grant select on public.video_requests to anon, authenticated;
grant insert on public.video_requests to authenticated;
grant update (status) on public.video_requests to authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid() and role = 'ADMIN'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
on public.profiles for select
to authenticated
using (id = auth.uid());

drop policy if exists "Admins can read all profiles" on public.profiles;
create policy "Admins can read all profiles"
on public.profiles for select
to authenticated
using (public.is_admin());

drop policy if exists "Public can read approved videos" on public.video_requests;
create policy "Public can read approved videos"
on public.video_requests for select
to anon, authenticated
using (status = 'APPROVED');

drop policy if exists "Users can read their own requests" on public.video_requests;
create policy "Users can read their own requests"
on public.video_requests for select
to authenticated
using (user_id = auth.uid());

drop policy if exists "Admins can read all requests" on public.video_requests;
create policy "Admins can read all requests"
on public.video_requests for select
to authenticated
using (public.is_admin());

drop policy if exists "Users can submit pending requests" on public.video_requests;
create policy "Users can submit pending requests"
on public.video_requests for insert
to authenticated
with check (
  user_id = auth.uid()
  and status = 'PENDING'
);

drop policy if exists "Admins can moderate pending requests" on public.video_requests;
create policy "Admins can moderate pending requests"
on public.video_requests for update
to authenticated
using (
  status = 'PENDING'
  and public.is_admin()
)
with check (
  status in ('APPROVED', 'REJECTED')
);
