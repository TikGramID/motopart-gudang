-- MotoPart Gudang - Seed Data (Data Contoh, 20 sparepart)
-- Jalankan SETELAH schema.sql

-- ============================================================================
-- MOTOR MODELS
-- ============================================================================

insert into motor_models (brand, model, year_from, year_to) values
  ('Honda', 'Beat FI', 2014, 2023),
  ('Honda', 'Scoopy', 2013, 2023),
  ('Honda', 'Vario 125', 2012, 2020),
  ('Honda', 'Vario 150', 2015, 2022),
  ('Honda', 'PCX 150', 2017, 2023),
  ('Yamaha', 'NMAX 155', 2015, 2023),
  ('Yamaha', 'Aerox 155', 2016, 2023),
  ('Yamaha', 'F1ZR', 2010, 2018),
  ('Yamaha', 'XSR 155', 2017, 2023),
  ('Suzuki', 'GSX-S150', 2014, 2020),
  ('Kawasaki', 'W175', 2014, 2020)
on conflict do nothing;

-- ============================================================================
-- PRODUCTS (20 sparepart contoh)
-- ============================================================================

insert into products (sku, part_number, name, brand, part_type, category, shelf_location, base_unit, pack_size, pack_unit, purchase_price, retail_price, workshop_price, min_stock) values
  ('SKU-001', '06455-KVB-T01', 'Kampas Rem Depan Beat FI', 'AHM', 'ori', 'Rem', 'A1-01', 'pcs', null, null, 15000, 25000, 20000, 10),
  ('SKU-002', '23100-K36-BA0', 'V-Belt Kit Vario 125/150', 'Honda', 'ori', 'CVT', 'B1-02', 'set', 1, null, 85000, 120000, 100000, 5),
  ('SKU-003', 'CPR9EA-9', 'Busi NGK CPR9EA-9', 'NGK', 'ori', 'Kelistrikan', 'B1-01', 'pcs', 24, 'box', 12000, 20000, 15000, 20),
  ('SKU-004', '08232-M99-K8LN1', 'Oli MPX2 0.8L', 'AHM', 'ori', 'Oli & Cairan', 'C3-02', 'btl', 12, 'box', 38000, 50000, 45000, 15),
  ('SKU-005', 'B6H-E4450-00', 'Filter Udara NMAX New', 'Yamaha', 'ori', 'CVT', 'A4-01', 'pcs', 1, null, 42000, 65000, 55000, 5),
  ('SKU-006', '06435-KWB-601', 'Kampas Rem Belakang Scoopy', 'AHM', 'ori', 'Rem', 'A1-02', 'pcs', null, null, 14000, 23000, 18000, 10),
  ('SKU-007', '17210-KZL-911', 'Aki Kering MF Vario 125', 'GS Yuasa', 'oem', 'Kelistrikan', 'C1-02', 'pcs', 1, null, 145000, 220000, 180000, 3),
  ('SKU-008', '15110-KWB-601', 'Thermostat Vario', 'AHM', 'ori', 'Mesin & CVT', 'B2-01', 'pcs', 1, null, 28000, 45000, 35000, 8),
  ('SKU-009', '16120-KWB-601', 'Filter Oli Beat FI', 'AHM', 'ori', 'Oli & Cairan', 'A2-02', 'pcs', 1, null, 18000, 30000, 24000, 10),
  ('SKU-010', '42111-KWB-601', 'Shockbreaker Belakang Vario', 'Showa', 'oem', 'Bodi', 'E1-01', 'pcs', 1, null, 285000, 420000, 350000, 2),
  ('SKU-011', '06111-KVB-T01', 'Kanvas Jok Beat', 'AHM', 'aftermarket', 'Bodi', 'E1-02', 'pcs', 1, null, 65000, 95000, 80000, 4),
  ('SKU-012', '31100-KZL-901', 'Rantai Kamke NMAX', 'DID', 'oem', 'CVT', 'B2-02', 'set', 1, null, 185000, 280000, 230000, 3),
  ('SKU-013', '12210-KZL-901', 'Gigi Gear NMAX', 'Yamaha', 'ori', 'Mesin & CVT', 'B2-03', 'pcs', 1, null, 35000, 55000, 45000, 6),
  ('SKU-014', '06131-KVA-305', 'Kanvas Jok Scoopy', 'AHM', 'ori', 'Bodi', 'E2-01', 'pcs', 1, null, 68000, 100000, 85000, 4),
  ('SKU-015', '08111-KWB-601', 'Oli Gardan Vario', 'AHM', 'ori', 'Oli & Cairan', 'D2-01', 'btl', 12, 'box', 22000, 35000, 28000, 10),
  ('SKU-016', 'B6H-14450-00', 'Filter Udara Vario 125/150', 'Yamaha', 'oem', 'CVT', 'A2-03', 'pcs', 1, null, 35000, 55000, 45000, 6),
  ('SKU-017', '06455-KWB-601', 'Kampas Rem Cakram PCX 150', 'AHM', 'ori', 'Rem', 'A1-03', 'pcs', null, null, 28000, 42000, 35000, 8),
  ('SKU-018', '16120-KZL-902', 'Filter Oli NMAX', 'Yamaha', 'ori', 'Oli & Cairan', 'A3-01', 'pcs', 1, null, 20000, 32000, 26000, 10),
  ('SKU-019', 'GTZ4S', 'Aki MF GTZ4S NMAX/Aerox', 'GS Yuasa', 'oem', 'Kelistrikan', 'C1-03', 'pcs', 1, null, 165000, 250000, 200000, 3),
  ('SKU-020', 'YML-SMT08', 'Oli Yamalube Supermatic 0.8L', 'Yamaha', 'ori', 'Oli & Cairan', 'D1-02', 'btl', 12, 'box', 36000, 48000, 42000, 12)
on conflict (sku) do nothing;

-- ============================================================================
-- PRODUCT COMPATIBILITY
-- ============================================================================

insert into product_compatibility (product_id, motor_model_id)
select p.id, m.id
from (values
  ('SKU-001', 'Beat FI'), ('SKU-001', 'Scoopy'), ('SKU-001', 'Vario 125'),
  ('SKU-002', 'Vario 125'), ('SKU-002', 'Vario 150'),
  ('SKU-003', 'Beat FI'), ('SKU-003', 'Scoopy'), ('SKU-003', 'NMAX 155'), ('SKU-003', 'Aerox 155'),
  ('SKU-004', 'Beat FI'), ('SKU-004', 'Scoopy'), ('SKU-004', 'PCX 150'),
  ('SKU-005', 'NMAX 155'), ('SKU-005', 'Aerox 155'),
  ('SKU-006', 'Scoopy'), ('SKU-006', 'Beat FI'),
  ('SKU-007', 'Vario 125'), ('SKU-007', 'PCX 150'),
  ('SKU-008', 'Vario 125'),
  ('SKU-009', 'Beat FI'),
  ('SKU-010', 'Vario 125'),
  ('SKU-011', 'Beat FI'),
  ('SKU-012', 'NMAX 155'), ('SKU-012', 'Aerox 155'),
  ('SKU-013', 'NMAX 155'),
  ('SKU-014', 'Scoopy'),
  ('SKU-015', 'Vario 125'),
  ('SKU-016', 'Vario 125'), ('SKU-016', 'Vario 150'),
  ('SKU-017', 'PCX 150'),
  ('SKU-018', 'NMAX 155'),
  ('SKU-019', 'NMAX 155'), ('SKU-019', 'Aerox 155'),
  ('SKU-020', 'NMAX 155'), ('SKU-020', 'Aerox 155'),
  ('SKU-003', 'F1ZR'), ('SKU-003', 'XSR 155')
) as t(sku, model)
join products p on p.sku = t.sku
join motor_models m on m.model = t.model
on conflict do nothing;

-- ============================================================================
-- STOCK MOVEMENTS (stok_base dihitung otomatis oleh trigger)
-- ============================================================================

-- Stok awal (masuk)
insert into stock_movements (moved_at, type, product_id, quantity, supplier, note, reason)
select current_date - interval '14 days', 'masuk', p.id, v.qty, v.supplier, 'Stok awal gudang', null
from (values
  ('SKU-001', 20, 'PT Honda Motor'),
  ('SKU-002', 23, 'PT Astra Honda Motor'),
  ('SKU-003', 48, 'PT NGK Indonesia'),
  ('SKU-004', 60, 'PT Astra Honda Motor'),
  ('SKU-005', 5, 'PT Yamaha Indonesia'),
  ('SKU-006', 15, 'PT Honda Motor'),
  ('SKU-007', 4, 'PT GS Yuasa'),
  ('SKU-008', 10, 'PT Honda Motor'),
  ('SKU-009', 25, 'PT Honda Motor'),
  ('SKU-010', 3, 'Toko Shock Showa'),
  ('SKU-011', 6, 'CV Sumber Rejeki'),
  ('SKU-012', 4, 'Toko Rantai Java'),
  ('SKU-013', 8, 'PT Yamaha Indonesia'),
  ('SKU-014', 5, 'CV Sumber Rejeki'),
  ('SKU-015', 24, 'PT Honda Motor'),
  ('SKU-016', 12, 'PT Yamaha Indonesia'),
  ('SKU-017', 10, 'PT Honda Motor'),
  ('SKU-018', 20, 'PT Yamaha Indonesia'),
  ('SKU-019', 3, 'PT GS Yuasa'),
  ('SKU-020', 36, 'PT Yamaha Indonesia')
) as v(sku, qty, supplier)
join products p on p.sku = v.sku;

-- Barang keluar (servis & penjualan)
insert into stock_movements (moved_at, type, product_id, quantity, destination, note, reason)
select current_date - interval '7 days', 'keluar', p.id, v.qty, v.dest, v.note, null
from (values
  ('SKU-001', 14, 'Bengkel Maju Jaya', 'Servis rem beat'),
  ('SKU-002', 5, 'Bengkel Scoopy Shock', 'Servis CVT'),
  ('SKU-003', 48, 'Toko Bang Joel', 'Penjualan part'),
  ('SKU-004', 12, 'Bengkel Maju Jaya', 'Ganti oli matic'),
  ('SKU-006', 3, 'Bengkel Berkah', 'Servis rem')
) as v(sku, qty, dest, note)
join products p on p.sku = v.sku;

-- Koreksi stok opname
insert into stock_movements (moved_at, type, product_id, quantity, reason, note)
values
  (current_date - interval '2 days', 'koreksi', (select id from products where sku = 'SKU-005'), -1, 'Stok opname', 'Selisih stok opname bulanan'),
  (current_date - interval '2 days', 'koreksi', (select id from products where sku = 'SKU-012'), 1, 'Stok opname', 'Temu 1 set rantai');
