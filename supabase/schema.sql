-- Clear Home catalog schema. Run this in Supabase Dashboard > SQL Editor.
-- Public visitors can read active catalog entries only; writes remain disabled until
-- the admin panel and its authenticated-user policies are configured.

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  description text,
  price numeric(12,2) not null default 0 check (price >= 0),
  image_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists products_category_id_idx on public.products(category_id);
create index if not exists products_active_idx on public.products(active);
create index if not exists categories_active_idx on public.categories(active);

alter table public.categories enable row level security;
alter table public.products enable row level security;

drop policy if exists "Public can view active categories" on public.categories;
create policy "Public can view active categories"
  on public.categories for select
  to anon, authenticated
  using (active = true);

drop policy if exists "Public can view active products" on public.products;
create policy "Public can view active products"
  on public.products for select
  to anon, authenticated
  using (active = true);

grant select on public.categories to anon, authenticated;
grant select on public.products to anon, authenticated;
