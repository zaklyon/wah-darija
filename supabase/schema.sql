-- Wah : base de données. À exécuter une fois dans Supabase (SQL Editor).
-- Chaque personne ne lit et n'écrit que ses propres lignes. Le classement familial
-- passe par des fonctions qui ne renvoient que prénom, points, série et étapes.

create table public.profiles(
  id uuid primary key references auth.users on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 30),
  created_at timestamptz not null default now()
);
create table public.progress(
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null check (jsonb_typeof(data)='object' and pg_column_size(data)<300000),
  updated_at timestamptz not null default now()
);
create table public.groups(
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 40),
  code text not null unique,
  created_at timestamptz not null default now()
);
create table public.members(
  user_id uuid primary key references auth.users on delete cascade,
  group_id uuid not null references public.groups on delete cascade,
  joined_at timestamptz not null default now()
);
create index on public.members(group_id);

alter table public.profiles enable row level security;
alter table public.progress enable row level security;
alter table public.groups   enable row level security;
alter table public.members  enable row level security;

revoke all on public.profiles, public.progress, public.groups, public.members from anon, authenticated;
grant select on public.profiles to authenticated;
grant update(name) on public.profiles to authenticated;
grant select, insert, update on public.progress to authenticated;

create policy "lire son profil"      on public.profiles for select to authenticated using ((select auth.uid())=id);
create policy "changer son prénom"   on public.profiles for update to authenticated using ((select auth.uid())=id) with check ((select auth.uid())=id);
create policy "lire sa progression"  on public.progress for select to authenticated using ((select auth.uid())=user_id);
create policy "créer sa progression" on public.progress for insert to authenticated with check ((select auth.uid())=user_id);
create policy "changer sa progression" on public.progress for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
-- groups et members : aucune règle, donc aucun accès direct.

create function public.on_new_user() returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.profiles(id,name) values(new.id, coalesce(nullif(left(btrim(new.raw_user_meta_data->>'name'),30),''),'Élève'));
  return new;
end $$;
create trigger wah_new_user after insert on auth.users for each row execute function public.on_new_user();

create function public.create_group(p_name text) returns text language plpgsql security definer set search_path='' as $$
declare u uuid := auth.uid(); g uuid; c text;
begin
  if u is null then raise exception 'non_connecte'; end if;
  if exists(select 1 from public.members where user_id=u) then raise exception 'deja_membre'; end if;
  c := upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));
  insert into public.groups(name,code) values(btrim(p_name),c) returning id into g;
  insert into public.members(user_id,group_id) values(u,g);
  return c;
end $$;

create function public.join_group(p_code text) returns text language plpgsql security definer set search_path='' as $$
declare u uuid := auth.uid(); g public.groups;
begin
  if u is null then raise exception 'non_connecte'; end if;
  if exists(select 1 from public.members where user_id=u) then raise exception 'deja_membre'; end if;
  select * into g from public.groups where code=upper(btrim(p_code)) for update;
  if g.id is null then raise exception 'code_inconnu'; end if;
  if (select count(*) from public.members where group_id=g.id)>=20 then raise exception 'complet'; end if;
  insert into public.members(user_id,group_id) values(u,g.id);
  return g.name;
end $$;

create function public.leave_group() returns void language plpgsql security definer set search_path='' as $$
declare g uuid;
begin
  delete from public.members where user_id=auth.uid() returning group_id into g;
  delete from public.groups where id=g and not exists(select 1 from public.members where group_id=g);
end $$;

create function public.my_group() returns table(name text, code text) language sql stable security definer set search_path='' as $$
  select g.name,g.code from public.groups g join public.members m on m.group_id=g.id where m.user_id=auth.uid()
$$;

create function public.group_board() returns table(name text, me boolean, week bigint, xp bigint, streak int, steps bigint)
language sql stable security definer set search_path='' as $$
  with d as (select (now() at time zone 'Europe/Paris')::date as t),
  p as (
    select pr.name, m.user_id=auth.uid() as me, coalesce(g.data,'{}'::jsonb) as j
    from public.members m join public.profiles pr on pr.id=m.user_id left join public.progress g on g.user_id=m.user_id
    where m.group_id=(select group_id from public.members where user_id=auth.uid())
  )
  select p.name, p.me,
    coalesce((select sum(least((e.value#>>'{}')::numeric,100000))::bigint from jsonb_each(case when jsonb_typeof(p.j->'days')='object' then p.j->'days' else '{}' end) e
      where jsonb_typeof(e.value)='number' and e.key>=to_char(date_trunc('week',d.t),'YYYY-MM-DD') and e.key<=to_char(d.t+1,'YYYY-MM-DD')),0),
    case when jsonb_typeof(p.j->'xp')='number' then least((p.j->>'xp')::numeric,1000000000)::bigint else 0 end,
    case when jsonb_typeof(p.j->'streak')='number' and p.j->>'last'>=to_char(d.t-1,'YYYY-MM-DD') then least((p.j->>'streak')::numeric,100000)::int else 0 end,
    (select count(*) from jsonb_object_keys(case when jsonb_typeof(p.j->'done')='object' then p.j->'done' else '{}' end))
  from p,d order by 3 desc, 4 desc, 1
$$;

create function public.delete_account() returns void language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is null then raise exception 'non_connecte'; end if;
  perform public.leave_group();
  delete from auth.users where id=auth.uid();
end $$;

revoke execute on function public.on_new_user(), public.create_group(text), public.join_group(text), public.leave_group(), public.my_group(), public.group_board(), public.delete_account() from public, anon, authenticated;
grant execute on function public.create_group(text), public.join_group(text), public.leave_group(), public.my_group(), public.group_board(), public.delete_account() to authenticated;
