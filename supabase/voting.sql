-- Prêmio Fanem — ativação do registro seguro de votos
-- Execute este arquivo no SQL Editor do Supabase antes de testar o envio real.
-- A função não grava o identificador do votante junto aos votos.

insert into public.award_categories (slug, title, description, sort_order, status)
values
  ('espirito-equipe', 'Espírito de Equipe', 'Para o colaborador(a) que está sempre disposto a colaborar e ajudar colegas.', 1, 'open'),
  ('inovacao-criacao', 'Inovação e Criação', 'Para quem transforma ideias em soluções que fazem a diferença.', 2, 'open'),
  ('dedicacao-inspira', 'Dedicação que Inspira', 'Para quem entrega todos os dias com presença, cuidado e entusiasmo.', 3, 'open'),
  ('genialidade-que-sobra', 'Genialidade que Sobra', 'Para quem compartilha o conhecimento e zela por manter a sabedoria viva.', 4, 'open'),
  ('evolucao-do-ano', 'Evolução do Ano', 'Para quem destacou-se e desenvolveu-se ao longo do ano, aprendendo e corrigindo.', 5, 'open')
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  sort_order = excluded.sort_order,
  status = excluded.status;

create or replace function public.submit_anonymous_ballot(
  p_voter_id uuid,
  p_votes jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  voter public.employees%rowtype;
  open_category_count integer;
  submitted_category_count integer;
  duplicate_category_count integer;
  ballot_id uuid := gen_random_uuid();
begin
  -- Serializa submissões para que duas abas não consigam registrar o mesmo votante.
  perform pg_advisory_xact_lock(hashtextextended('premiofanem-voting', 0));

  select * into voter
    from public.employees
   where id = p_voter_id
     and active = true;

  if not found then
    raise exception using errcode = 'P0001', message = 'VOTER_NOT_FOUND';
  end if;

  if jsonb_typeof(p_votes) <> 'array' or jsonb_array_length(p_votes) <> 5 then
    raise exception using errcode = 'P0001', message = 'EXACTLY_FIVE_VOTES_REQUIRED';
  end if;

  select count(*) into open_category_count
    from public.award_categories
   where status = 'open';

  if open_category_count <> 5 then
    raise exception using errcode = 'P0001', message = 'VOTING_CATEGORIES_NOT_READY';
  end if;

  select count(*) into submitted_category_count
    from jsonb_to_recordset(p_votes) as submitted(slug text, nominee_id uuid);

  select count(*) into duplicate_category_count
    from (
      select slug
        from jsonb_to_recordset(p_votes) as submitted(slug text, nominee_id uuid)
       group by slug
      having count(*) > 1
    ) duplicates;

  if submitted_category_count <> 5 or duplicate_category_count > 0 then
    raise exception using errcode = 'P0001', message = 'ONE_VOTE_PER_CATEGORY_REQUIRED';
  end if;

  if exists (
    select 1
      from jsonb_to_recordset(p_votes) as submitted(slug text, nominee_id uuid)
      left join public.award_categories category
        on category.slug = submitted.slug
       and category.status = 'open'
     where category.id is null
  ) then
    raise exception using errcode = 'P0001', message = 'INVALID_CATEGORY';
  end if;

  if exists (
    select 1
      from jsonb_to_recordset(p_votes) as submitted(slug text, nominee_id uuid)
      left join public.employees nominee
        on nominee.id = submitted.nominee_id
       and nominee.active = true
     where nominee.id is null
  ) then
    raise exception using errcode = 'P0001', message = 'INVALID_NOMINEE';
  end if;

  if exists (
    select 1
      from jsonb_to_recordset(p_votes) as submitted(slug text, nominee_id uuid)
      join public.employees nominee on nominee.id = submitted.nominee_id
     where nominee.id = voter.id
        or nominee.department_id = voter.department_id
  ) then
    raise exception using errcode = 'P0001', message = 'NOMINEE_NOT_ALLOWED';
  end if;

  if exists (
    select 1 from public.voter_participation where employee_id = voter.id
  ) then
    raise exception using errcode = 'P0001', message = 'VOTER_ALREADY_SUBMITTED';
  end if;

  insert into public.anonymous_votes (anonymous_ballot_id, category_id, nominee_id)
  select ballot_id, category.id, submitted.nominee_id
    from jsonb_to_recordset(p_votes) as submitted(slug text, nominee_id uuid)
    join public.award_categories category
      on category.slug = submitted.slug
     and category.status = 'open';

  insert into public.voter_participation (employee_id)
  values (voter.id);

  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.submit_anonymous_ballot(uuid, jsonb) from public;
grant execute on function public.submit_anonymous_ballot(uuid, jsonb) to anon, authenticated;
