-- Prêmio Fanem — esquema inicial
-- Execute no SQL Editor do projeto Supabase antes de conectar os dados reais.
-- Não contém a chave service_role e não cria vínculo entre votante e escolha.

create extension if not exists pgcrypto;

do $$ begin
  create type public.voting_status as enum ('draft', 'open', 'closed', 'published');
exception when duplicate_object then null;
end $$;

create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  department_id uuid not null references public.departments(id) on update cascade,
  photo_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.award_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null,
  sort_order integer not null unique,
  status public.voting_status not null default 'draft',
  created_at timestamptz not null default now()
);

-- Controle de quem concluiu a participação. Administradores podem consultar este registro.
create table if not exists public.voter_participation (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null unique references public.employees(id) on update cascade,
  submitted_at timestamptz not null default now()
);

-- O voto não possui voter_id/employee_id do participante. anonymous_ballot_id é descartável
-- e não deve ser persistido junto ao registro de participação.
create table if not exists public.anonymous_votes (
  id uuid primary key default gen_random_uuid(),
  anonymous_ballot_id uuid not null default gen_random_uuid(),
  category_id uuid not null references public.award_categories(id) on update cascade,
  nominee_id uuid not null references public.employees(id) on update cascade,
  created_at timestamptz not null default now(),
  unique (anonymous_ballot_id, category_id)
);

create index if not exists employees_department_idx on public.employees(department_id);
create index if not exists anonymous_votes_category_idx on public.anonymous_votes(category_id);
create index if not exists anonymous_votes_nominee_idx on public.anonymous_votes(nominee_id);

alter table public.departments enable row level security;
alter table public.employees enable row level security;
alter table public.award_categories enable row level security;
alter table public.voter_participation enable row level security;
alter table public.anonymous_votes enable row level security;

-- As policies definem quais linhas podem ser lidas; estes grants liberam o SELECT
-- para o papel público usado pelo frontend, sem permitir gravações.
grant usage on schema public to anon, authenticated;
grant select on public.departments, public.employees, public.award_categories to anon, authenticated;

drop policy if exists "public can read active departments" on public.departments;
create policy "public can read active departments"
  on public.departments for select to anon, authenticated
  using (active = true);

drop policy if exists "public can read active employees" on public.employees;
create policy "public can read active employees"
  on public.employees for select to anon, authenticated
  using (active = true);

drop policy if exists "public can read active categories" on public.award_categories;
create policy "public can read active categories"
  on public.award_categories for select to anon, authenticated
  using (status in ('open', 'published'));

-- Não conceder insert/update/delete ao cliente público nestas duas tabelas.
-- A gravação deverá passar por uma Edge Function ou API server-side transacional,
-- que valide as cinco categorias, impeça auto voto e grave a participação separadamente.

comment on table public.voter_participation is 'Controle de participação; não contém escolhas.';
comment on table public.anonymous_votes is 'Apuração anônima; não contém o identificador do votante.';
