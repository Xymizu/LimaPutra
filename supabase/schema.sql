-- Ledger POS — Supabase schema
-- Jalankan seluruh file ini di Supabase SQL Editor.
-- Kolom snake_case; layer sync di aplikasi yang memetakan ke camelCase.

-- updated_at otomatis
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- catalog
create table if not exists public.catalog (
  id text primary key,
  name text not null,
  category text not null default '',
  unit text not null default '',
  price bigint not null default 0,
  options jsonb not null default '[]'::jsonb,
  cut_type text not null default 'percent' check (cut_type in ('percent', 'nominal')),
  cut_value bigint not null default 0,
  image text not null default '',
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- tautan katalog -> stok bahan (mis. kertas untuk layanan cetak)
alter table public.catalog add column if not exists stock_id text not null default '';
alter table public.catalog add column if not exists stock_per_unit numeric not null default 1;
alter table public.catalog add column if not exists stock_links jsonb not null default '[]'::jsonb;

-- customers
create table if not exists public.customers (
  id text primary key,
  name text not null,
  phone text not null default '',
  address text not null default '',
  member boolean not null default false,
  role text not null default 'umum' check (role in ('umum', 'reseller')),
  orders integer not null default 0,
  total_spent bigint not null default 0,
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- orders
create table if not exists public.orders (
  id text primary key,
  customer text not null,
  service text not null default '',
  date text not null default '',
  deadline text not null default '',
  amount bigint not null default 0,
  status text not null default 'Menunggu'
    check (status in ('Menunggu', 'Proses', 'Menunggu Diambil', 'Selesai', 'Batal')),
  note text,
  paid bigint not null default 0,
  method text not null default 'Tunai',
  personal_total bigint not null default 0,
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- tautan order -> pelanggan, item struk, dan tanggal pelunasan
alter table public.orders add column if not exists customer_id text not null default '';
alter table public.orders add column if not exists paid_at text not null default '';
alter table public.orders add column if not exists items jsonb not null default '[]'::jsonb;

-- stock
create table if not exists public.stock (
  id text primary key,
  name text not null,
  category text not null default '',
  unit text not null default '',
  qty numeric not null default 0,
  min_qty numeric not null default 0,
  price bigint not null default 0,
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- stock_movements
create table if not exists public.stock_movements (
  id text primary key,
  stock_id text not null,
  name text not null default '',
  unit text not null default '',
  type text not null check (type in ('in', 'out')),
  qty numeric not null default 0,
  price bigint not null default 0,
  date text not null default '',
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- settings (satu baris)
create table if not exists public.settings (
  id text primary key default 'default',
  admin_name text not null default 'Admin',
  theme text not null default 'light' check (theme in ('light', 'dark')),
  receipt jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- trigger updated_at
do $$
declare
  t text;
begin
  foreach t in array array['catalog','customers','orders','stock','stock_movements','settings'] loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- Realtime (lewati yang sudah terdaftar)
do $$
declare
  t text;
begin
  foreach t in array array['catalog','customers','orders','stock','stock_movements','settings'] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- RLS: tanpa auth, anon boleh baca/tulis.
-- PENTING: anon key tertanam di aplikasi dan bisa diekstrak.
-- Siapa pun yang punya URL + key bisa mengakses data. Terima risiko ini
-- atau tambahkan auth sebelum dipakai di luar perangkat sendiri.
do $$
declare
  t text;
begin
  foreach t in array array['catalog','customers','orders','stock','stock_movements','settings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists anon_all on public.%I', t);
    execute format('create policy anon_all on public.%I for all to anon, authenticated using (true) with check (true)', t);
  end loop;
end $$;

-- Storage untuk gambar katalog & stempel
insert into storage.buckets (id, name, public)
values ('images', 'images', true)
on conflict (id) do nothing;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'images_anon_all'
  ) then
    create policy images_anon_all on storage.objects
      for all to anon, authenticated
      using (bucket_id = 'images')
      with check (bucket_id = 'images');
  end if;
end $$;

-- Baris settings awal
insert into public.settings (id)
values ('default')
on conflict (id) do nothing;
