-- الشاهين Gift: catalog, deals, bundles, wrapping services and shop settings.
-- Everyone can read the catalog. Only users listed in public.admins can change anything.

create extension if not exists pgcrypto;

-- Admins ------------------------------------------------------------------
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Catalog -----------------------------------------------------------------
create table public.categories (
  id text primary key,
  name text not null,
  sort int not null default 0
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  category_id text not null references public.categories (id) on update cascade,
  price numeric(10, 2) not null check (price >= 0),
  unit text not null default 'د.ل',
  note text not null default '',
  image_path text,
  -- Drawing used when there is no photo yet.
  art_kind text not null default 'box',
  art_paper text not null default '#ffffff',
  art_a text not null default '#e8436f',
  art_b text not null default '#f6a3b8',
  bg text not null default '#f6e4ea',
  is_new boolean not null default false,
  available boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_category_idx on public.products (category_id);

create table public.deals (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null unique references public.products (id) on delete cascade,
  deal_price numeric(10, 2) not null check (deal_price >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.wrap_services (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  price numeric(10, 2) not null check (price >= 0),
  sort int not null default 0
);

create table public.bundles (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  price numeric(10, 2) not null default 0 check (price >= 0),
  active boolean not null default false,
  art_kind text not null default 'box',
  art_a text not null default '#ffffff',
  art_b text not null default '#c2185b',
  bg text not null default '#f3e6d0',
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table public.bundle_items (
  id uuid primary key default gen_random_uuid(),
  bundle_id uuid not null references public.bundles (id) on delete cascade,
  product_id uuid references public.products (id) on delete cascade,
  wrap_service_id uuid references public.wrap_services (id) on delete cascade,
  sort int not null default 0,
  check ((product_id is null) <> (wrap_service_id is null))
);
create unique index bundle_items_product_uq on public.bundle_items (bundle_id, product_id) where product_id is not null;
create unique index bundle_items_wrap_uq on public.bundle_items (bundle_id, wrap_service_id) where wrap_service_id is not null;

create table public.settings (
  id int primary key default 1 check (id = 1),
  shop_name text not null default 'الشاهين Gift',
  slogan text not null default 'نهديك جمال التفاصيل',
  address text not null default '',
  hours text not null default '',
  phone text not null default '',
  facebook_url text not null default '',
  announcement_enabled boolean not null default true,
  announcement_text text not null default '',
  featured_deal_id uuid references public.deals (id) on delete set null,
  updated_at timestamptz not null default now()
);

insert into public.settings (id) values (1);

-- Photos of past work for the "من أعمالنا" gallery.
create table public.gallery_photos (
  id uuid primary key default gen_random_uuid(),
  image_path text not null,
  caption text not null default '',
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table public.activity_log (
  id bigint generated always as identity primary key,
  message text not null,
  user_id uuid default auth.uid(),
  created_at timestamptz not null default now()
);

-- Keep updated_at current
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();
create trigger settings_touch before update on public.settings
  for each row execute function public.touch_updated_at();

-- Table access for the website's keys. Row level security below decides which rows.
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.products, public.deals, public.wrap_services,
  public.bundles, public.bundle_items, public.settings, public.gallery_photos to anon, authenticated;
grant insert, update, delete on public.categories, public.products, public.deals, public.wrap_services,
  public.bundles, public.bundle_items, public.gallery_photos to authenticated;
grant update on public.settings to authenticated;
grant select, insert on public.activity_log to authenticated;
grant select on public.admins to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- Row level security -------------------------------------------------------
alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.deals enable row level security;
alter table public.wrap_services enable row level security;
alter table public.bundles enable row level security;
alter table public.bundle_items enable row level security;
alter table public.settings enable row level security;
alter table public.gallery_photos enable row level security;
alter table public.activity_log enable row level security;

-- Anyone may read the public catalog.
create policy "public read" on public.categories for select using (true);
create policy "public read" on public.products for select using (true);
create policy "public read" on public.deals for select using (true);
create policy "public read" on public.wrap_services for select using (true);
create policy "public read" on public.bundles for select using (true);
create policy "public read" on public.bundle_items for select using (true);
create policy "public read" on public.settings for select using (true);
create policy "public read" on public.gallery_photos for select using (true);
create policy "admin write" on public.gallery_photos for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Only admins may write.
create policy "admin write" on public.categories for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin write" on public.products for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin write" on public.deals for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin write" on public.wrap_services for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin write" on public.bundles for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin write" on public.bundle_items for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin write" on public.settings for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- The change log and the admin list are visible to admins only.
create policy "admin read" on public.activity_log for select to authenticated using (public.is_admin());
create policy "admin insert" on public.activity_log for insert to authenticated with check (public.is_admin());
create policy "admin read self" on public.admins for select to authenticated using (user_id = auth.uid());

-- Product photos -----------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "admin list photos" on storage.objects for select to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
create policy "admin upload photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());
create policy "admin update photos" on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
create policy "admin delete photos" on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
