-- Prêmio Fanem — painel administrativo com dados reais e votos agregados
-- Execute depois de supabase/voting.sql no SQL Editor do Supabase.
-- A senha é verificada no servidor; a função nunca retorna votos individuais.

create table if not exists public.admin_settings (
  id boolean primary key default true,
  password_hash text not null,
  updated_at timestamptz not null default now()
);

insert into public.admin_settings (id, password_hash)
values (true, extensions.crypt('pr3m1ioF@NEM2026', extensions.gen_salt('bf')))
on conflict (id) do update set
  password_hash = excluded.password_hash,
  updated_at = now();

alter table public.admin_settings enable row level security;
revoke all on public.admin_settings from anon, authenticated;

create or replace function public.get_admin_dashboard(p_password text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  participation jsonb;
  department_stats jsonb;
  category_progress jsonb;
  top_five jsonb;
  voted_count integer;
  employee_count integer;
begin
  if not exists (
    select 1 from public.admin_settings
     where id = true and password_hash = extensions.crypt(p_password, password_hash)
  ) then
    raise exception using errcode = 'P0001', message = 'ADMIN_UNAUTHORIZED';
  end if;

  select count(*) into employee_count from public.employees where active = true;
  select count(*) into voted_count from public.voter_participation;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', employee.id,
    'full_name', employee.full_name,
    'department', department.name,
    'photo_url', employee.photo_url,
    'voted', participation.id is not null
  ) order by employee.full_name), '[]'::jsonb)
    into participation
    from public.employees employee
    join public.departments department on department.id = employee.department_id
    left join public.voter_participation participation on participation.employee_id = employee.id
   where employee.active = true;

  select coalesce(jsonb_agg(jsonb_build_object(
    'department', stats.department,
    'total', stats.total,
    'voted', stats.voted,
    'percentage', stats.percentage
  ) order by stats.department), '[]'::jsonb)
    into department_stats
    from (
      select department.name as department,
             count(employee.id)::integer as total,
             count(participation.id)::integer as voted,
             case when count(employee.id) = 0 then 0
                  else round(count(participation.id)::numeric * 100 / count(employee.id))::integer end as percentage
        from public.departments department
        left join public.employees employee on employee.department_id = department.id and employee.active = true
        left join public.voter_participation participation on participation.employee_id = employee.id
       where department.active = true
       group by department.name
    ) stats;

  select coalesce(jsonb_agg(jsonb_build_object(
    'slug', category.slug,
    'title', category.title,
    'received', category.received,
    'percentage', case when voted_count = 0 then 0 else round(category.received::numeric * 100 / voted_count)::integer end
  ) order by category.sort_order), '[]'::jsonb)
    into category_progress
    from (
      select categories.slug, categories.title, categories.sort_order,
             count(votes.id)::integer as received
        from public.award_categories categories
        left join public.anonymous_votes votes on votes.category_id = categories.id
       where categories.status in ('open', 'published')
       group by categories.id, categories.slug, categories.title, categories.sort_order
    ) category;

  select coalesce(jsonb_agg(jsonb_build_object(
    'slug', category.slug,
    'title', category.title,
    'entries', category.entries
  ) order by category.sort_order), '[]'::jsonb)
    into top_five
    from (
      select categories.slug, categories.title, categories.sort_order,
        coalesce((
          select jsonb_agg(jsonb_build_object(
            'full_name', ranked.full_name,
            'department', ranked.department,
            'votes', ranked.votes,
            'percentage', case when totals.total = 0 then 0 else round(ranked.votes::numeric * 100 / totals.total)::integer end
          ) order by ranked.votes desc, ranked.full_name)
          from (
            select employee.full_name, department.name as department, count(votes.id)::integer as votes
              from public.anonymous_votes votes
              join public.employees employee on employee.id = votes.nominee_id
              join public.departments department on department.id = employee.department_id
             where votes.category_id = categories.id
             group by employee.id, employee.full_name, department.name
             order by count(votes.id) desc, employee.full_name
             limit 5
          ) ranked
          cross join lateral (
            select count(*)::integer as total from public.anonymous_votes where category_id = categories.id
          ) totals
        ), '[]'::jsonb) as entries
      from public.award_categories categories
     where categories.status in ('open', 'published')
    ) category;

  return jsonb_build_object(
    'participation', participation,
    'department_stats', department_stats,
    'category_progress', category_progress,
    'top_five', top_five,
    'totals', jsonb_build_object(
      'employees', employee_count,
      'voted', voted_count,
      'pending', greatest(employee_count - voted_count, 0),
      'percentage', case when employee_count = 0 then 0 else round(voted_count::numeric * 100 / employee_count)::integer end
    )
  );
end;
$$;

revoke all on function public.get_admin_dashboard(text) from public;
grant execute on function public.get_admin_dashboard(text) to anon, authenticated;
