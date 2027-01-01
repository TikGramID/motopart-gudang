-- MotoPart Gudang - Supabase Schema (v2)

-- ============================================================================
-- TABLES
-- ============================================================================

create table if not exists motor_models (
  id uuid primary key default gen_random_uuid(),
  brand text not null,
  model text not null,
  year_from smallint,
  year_to smallint,
  created_at timestamptz default now(),
  unique (brand, model, year_from, year_to)
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  sku text unique not null,
  part_number text,
  name text not null,
  brand text,
  part_type text check (part_type in ('ori', 'oem', 'aftermarket')),
  category text,
  shelf_location text,
  base_unit text not null default 'pcs',
  pack_size smallint,
  pack_unit text,
  purchase_price numeric(12,2),
  retail_price numeric(12,2),
  workshop_price numeric(12,2),
  min_stock smallint not null default 0,
  stock_base integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz default now()
);

create table if not exists product_compatibility (
  product_id uuid not null references products(id) on delete cascade,
  motor_model_id uuid not null references motor_models(id) on delete cascade,
  primary key (product_id, motor_model_id)
);

create table if not exists stock_movements (
  id uuid primary key default gen_random_uuid(),
  moved_at date not null default current_date,
  type text not null check (type in ('masuk', 'keluar', 'koreksi')),
  product_id uuid not null references products(id),
  quantity integer not null,
  unit_price numeric(12,2),
  supplier text,
  destination text,
  reason text,
  note text,
  created_at timestamptz default now()
);

-- ============================================================================
-- CONSTRAINTS: stok tidak boleh minus (validasi di database, sesuai PRD)
-- ============================================================================

do $$ begin
  alter table products add constraint chk_stock_non_negative check (stock_base >= 0);
exception when duplicate_object then null; end $$;

-- ============================================================================
-- TRIGGER: stok_base dihitung ulang dari seluruh movement.
-- Trigger AFTER INSERT, jadi baris baru sudah termasuk di agregasi.
-- Stok minus ditolak dengan exception.
-- ============================================================================

create or replace function fn_apply_stock_movement() returns trigger as $$
declare
  new_stock integer;
begin
  if new.type in ('masuk', 'keluar') and new.quantity <= 0 then
    raise exception 'Jumlah %s harus lebih dari 0', new.type;
  end if;
  if new.type = 'koreksi' and new.quantity = 0 then
    raise exception 'Selisih koreksi tidak boleh 0';
  end if;

  select coalesce(sum(
    case m.type
      when 'masuk' then m.quantity
      when 'keluar' then -m.quantity
      else m.quantity
    end), 0)::integer
  into new_stock
  from stock_movements m
  where m.product_id = new.product_id;

  if new_stock < 0 then
    raise exception 'Stok tidak boleh minus (akan menjadi %s)', new_stock;
  end if;

  update products set stock_base = new_stock where id = new.product_id;
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_apply_stock_movement on stock_movements;
create trigger trg_apply_stock_movement
after insert on stock_movements
for each row execute function fn_apply_stock_movement();

-- ============================================================================
-- INDEXES
-- ============================================================================

create index if not exists idx_products_sku on products(sku);
create index if not exists idx_stock_movements_product_id on stock_movements(product_id);
create index if not exists idx_stock_movements_moved_at on stock_movements(moved_at desc);
create index if not exists idx_product_compatibility_product_id on product_compatibility(product_id);
create index if not exists idx_product_compatibility_motor_model_id on product_compatibility(motor_model_id);

-- ============================================================================
-- ROW LEVEL SECURITY
-- Versi 1 tanpa login: operasi terbuka untuk role anon (sesuai PRD, data contoh).
-- PENTING: pasang auth + policy ketat sebelum diisi data asli / dibagikan.
-- stock_movements sengaja TANPA policy UPDATE/DELETE: transaksi tidak bisa
-- diubah/dihapus, hanya dikoreksi (sesuai PRD).
-- ============================================================================

alter table motor_models enable row level security;
alter table products enable row level security;
alter table product_compatibility enable row level security;
alter table stock_movements enable row level security;

drop policy if exists motor_models_select on motor_models;
create policy motor_models_select on motor_models for select using (true);
drop policy if exists motor_models_insert on motor_models;
create policy motor_models_insert on motor_models for insert with check (true);

drop policy if exists products_rw on products;
create policy products_rw on products for all using (true) with check (true);

drop policy if exists compatibility_rw on product_compatibility;
create policy compatibility_rw on product_compatibility for all using (true) with check (true);

drop policy if exists movements_select on stock_movements;
create policy movements_select on stock_movements for select using (true);
drop policy if exists movements_insert on stock_movements;
create policy movements_insert on stock_movements for insert with check (true);

-- ============================================================================
-- v2.1: Jenis/kategori barang (item_categories) — dikelola manual dari aplikasi
-- ============================================================================

create table if not exists item_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz default now()
);

alter table item_categories enable row level security;

drop policy if exists item_categories_rw on item_categories;
create policy item_categories_rw on item_categories for all using (true) with check (true);

-- Kategori bawaan (opsional, bisa diubah/dihapus dari aplikasi)
insert into item_categories (name) values ('Rem'), ('Mesin & CVT'), ('Oli & Cairan'), ('Kelistrikan'), ('Bodi')
on conflict (name) do nothing;
