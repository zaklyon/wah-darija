-- Synchronisation versionnée (issue #1). Additif : la colonne data existante n'est ni modifiée ni effacée,
-- et les pages encore ouvertes sur l'ancienne version continuent de fonctionner.
alter table public.progress
  add column state jsonb check (state is null or (jsonb_typeof(state)='object' and pg_column_size(state)<300000)),
  add column version bigint not null default 0;
alter table public.progress alter column data set default '{}'::jsonb;

-- state et version ne s'écrivent que par save_progress ; l'ancien client garde l'accès à data.
revoke insert, update on public.progress from authenticated;
grant insert(user_id,data,updated_at), update(user_id,data,updated_at) on public.progress to authenticated;

-- Écrit seulement si p_version est la version en base. Sinon, ne touche à rien et renvoie l'état actuel.
create function public.save_progress(p_state jsonb, p_version bigint)
returns table(ok boolean, version bigint, state jsonb) language plpgsql security definer set search_path='' as $$
#variable_conflict use_column
declare u uuid := auth.uid(); n bigint;
begin
  if u is null then raise exception 'non_connecte'; end if;
  if p_state is null or jsonb_typeof(p_state)<>'object' then raise exception 'etat_invalide'; end if;
  insert into public.progress(user_id) values(u) on conflict (user_id) do nothing;
  update public.progress p set state=p_state, version=p.version+1, updated_at=now()
    where p.user_id=u and p.version=p_version returning p.version into n;
  if found then return query select true, n, null::jsonb;
  else return query select false, p.version, p.state from public.progress p where p.user_id=u; end if;
end $$;

-- Points de la semaine (lundi à dimanche) contenant le jour p_today.
create function public.week_points(p_days jsonb, p_today date) returns bigint language sql immutable set search_path='' as $$
  select coalesce(sum(least(greatest((e.value#>>'{}')::numeric,0),100000)),0)::bigint
  from jsonb_each(case when jsonb_typeof(p_days)='object' then p_days else '{}' end) e
  where jsonb_typeof(e.value)='number'
    and e.key>=to_char(date_trunc('week',p_today),'YYYY-MM-DD') and e.key<to_char(date_trunc('week',p_today)+interval '7 days','YYYY-MM-DD')
$$;

create or replace function public.group_board() returns table(name text, me boolean, week bigint, xp bigint, streak int, steps bigint)
language sql stable security definer set search_path='' as $$
  with d as (select (now() at time zone 'Europe/Paris')::date as t),
  p as (
    select pr.name, m.user_id=auth.uid() as me, coalesce(g.state,g.data,'{}'::jsonb) as j
    from public.members m join public.profiles pr on pr.id=m.user_id left join public.progress g on g.user_id=m.user_id
    where m.group_id=(select group_id from public.members where user_id=auth.uid())
  )
  select p.name, p.me, public.week_points(p.j->'days',d.t),
    case when jsonb_typeof(p.j->'xp')='number' then least((p.j->>'xp')::numeric,1000000000)::bigint else 0 end,
    case when jsonb_typeof(p.j->'streak')='number' and p.j->>'last'>=to_char(d.t-1,'YYYY-MM-DD') then least((p.j->>'streak')::numeric,100000)::int else 0 end,
    (select count(*) from jsonb_object_keys(case when jsonb_typeof(p.j->'done')='object' then p.j->'done' else '{}' end))
  from p,d order by 3 desc, 4 desc, 1
$$;

revoke execute on function public.save_progress(jsonb,bigint), public.week_points(jsonb,date) from public, anon, authenticated;
grant execute on function public.save_progress(jsonb,bigint) to authenticated;
