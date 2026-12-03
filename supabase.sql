-- US: اجرا در Supabase > SQL Editor (یک‌بار)
create table profiles(id uuid primary key references auth.users on delete cascade, name text not null default '', created_at timestamptz default now());
create table spaces(id uuid primary key default gen_random_uuid(), start_date date not null default current_date, created_by uuid references auth.users, created_at timestamptz default now());
create table members(space_id uuid references spaces on delete cascade, user_id uuid references auth.users on delete cascade, primary key(space_id,user_id), unique(user_id));
create table invites(code text primary key, space_id uuid references spaces on delete cascade, created_by uuid references auth.users, expires_at timestamptz not null, used_by uuid references auth.users);
create table notes(id bigint generated always as identity primary key, space_id uuid references spaces on delete cascade, user_id uuid references auth.users, body text not null check(char_length(body)<=500), created_at timestamptz default now());
alter table profiles enable row level security; alter table spaces enable row level security; alter table members enable row level security; alter table invites enable row level security; alter table notes enable row level security;

create function is_member(s uuid) returns boolean language sql security definer stable set search_path=public as $$ select exists(select 1 from members where space_id=s and user_id=auth.uid()) $$;
create function shares_space(u uuid) returns boolean language sql security definer stable set search_path=public as $$ select u=auth.uid() or exists(select 1 from members a join members b on a.space_id=b.space_id where a.user_id=auth.uid() and b.user_id=u) $$;

create policy p_sel on profiles for select using (shares_space(id));
create policy p_ins on profiles for insert with check (id=auth.uid());
create policy p_upd on profiles for update using (id=auth.uid());
create policy m_sel on members for select using (is_member(space_id));
create policy s_sel on spaces for select using (is_member(id));
create policy s_upd on spaces for update using (is_member(id));
create policy n_sel on notes for select using (is_member(space_id));
create policy n_ins on notes for insert with check (is_member(space_id) and user_id=auth.uid());
-- invites: هیچ policy ندارد؛ فقط از طریق توابع زیر

create function create_space(p_start date) returns uuid language plpgsql security definer set search_path=public as $$
declare s uuid; begin
 if auth.uid() is null then raise exception 'auth'; end if;
 insert into spaces(start_date,created_by) values (coalesce(p_start,current_date),auth.uid()) returning id into s;
 insert into members values (s,auth.uid()); return s; end $$;

create function create_invite() returns text language plpgsql security definer set search_path=public as $$
declare s uuid; c text; begin
 select space_id into s from members where user_id=auth.uid();
 if s is null then raise exception 'no space'; end if;
 if (select count(*) from members where space_id=s)>=2 then raise exception 'full'; end if;
 delete from invites where space_id=s and used_by is null;
 c:=upper(substr(md5(random()::text||clock_timestamp()::text||auth.uid()::text),1,8));
 insert into invites values (c,s,auth.uid(),now()+interval '48 hours',null); return c; end $$;

create function accept_invite(p_code text) returns uuid language plpgsql security definer set search_path=public as $$
declare i invites; begin
 if auth.uid() is null then raise exception 'auth'; end if;
 if exists(select 1 from members where user_id=auth.uid()) then raise exception 'already'; end if;
 select * into i from invites where code=upper(trim(p_code)) and used_by is null and expires_at>now() for update;
 if not found then raise exception 'invalid'; end if;
 if (select count(*) from members where space_id=i.space_id)>=2 then raise exception 'full'; end if;
 insert into members values (i.space_id,auth.uid());
 update invites set used_by=auth.uid() where code=i.code; return i.space_id; end $$;

revoke execute on function create_space,create_invite,accept_invite from public, anon;
grant execute on function create_space,create_invite,accept_invite to authenticated;
alter publication supabase_realtime add table notes;
