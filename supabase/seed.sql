-- MotoPart Gudang - Seed Data (Data Contoh)
-- Jalankan setelah schema.sql selesai

-- Motor models
INSERT INTO motor_models (brand, model, year_from, year_to) VALUES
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
  ('Kawasaki', 'W175', 2014, 2020);

-- Products (contoh 15 item)
INSERT INTO products (sku, part_number, name, brand, part_type, category, shelf_location, base_unit, pack_size, pack_unit, purchase_price, retail_price, workshop_price, min_stock) VALUES
  ('SKU-001', '06455-KVB-T01', 'Kampas Rem Depan Beat FI', 'AHM', 'ori', 'Rem', 'A1-01', 'pcs', NULL, NULL, 15000, 25000, 20000, 10),
  ('SKU-002', '23100-K36-BA0', 'V-Belt Kit Vario 125/150', 'Honda', 'ori', 'CVT', 'B1-01', 'set', 1, NULL, 85000, 120000, 100000, 5),
  ('SKU-003', '98059-59916', 'Busi NGK CPR9EA-9', 'NGK', 'ori', 'Kelistrikan', 'C1-01', 'pcs', 24, 'box', 12000, 20000, 15000, 20),
  ('SKU-004', '08232-M99-K8LN1', 'Oli MPX2 0.8L', 'AHM', 'ori', 'Oli & Cairan', 'D1-01', 'btl', 12, 'box', 38000, 50000, 45000, 15),
  ('SKU-005', 'B6H-E4450-00', 'Filter Udara NMAX New', 'Yamaha', 'ori', 'CVT', 'A2-01', 'pcs', 1, NULL, 42000, 65000, 55000, 5),
  ('SKU-006', '06435-KWB-601', 'Kampas Rem Belakang Scoopy', 'AHM', 'ori', 'Rem', 'A1-02', 'pcs', NULL, NULL, 14000, 23000, 18000, 10),
  ('SKU-007', '17210-KZL-911', 'Aki Kering MF Vario 125', 'GS Yuasa', 'oem', 'Kelistrikan', 'C1-02', 'pcs', 1, NULL, 145000, 220000, 180000, 3),
  ('SKU-008', '15110-KWB-601', 'Thermostat Vario', 'AHM', 'ori', 'Mesin & CVT', 'B2-01', 'pcs', 1, NULL, 28000, 45000, 35000, 8),
  ('SKU-009', '16120-KZL-901', 'Filter Oli Beat FI', 'AHM', 'ori', 'Oli & Cairan', 'A2-02', 'pcs', 1, NULL, 18000, 30000, 24000, 10),
  ('SKU-010', '42111-KWB-601', 'Shockbreaker Belakang Vario', 'Showa', 'oem', 'Bodi', 'E1-01', 'pcs', 1, NULL, 285000, 420000, 350000, 2),
  ('SKU-011', '06111-KVB-T01', 'Kanvas Jok Beat', 'AHM', 'aftermarket', 'Bodi', 'E1-02', 'pcs', 1, NULL, 65000, 95000, 80000, 4),
  ('SKU-012', '31100-KZL-901', 'Rantai Kamke NMAX', 'DID', 'oem', 'CVT', 'B2-02', 'set', 1, NULL, 185000, 280000, 230000, 3),
  ('SKU-013', '12210-KZL-901', 'Gigi Gear NMAX', 'Yamaha', 'ori', 'Mesin & CVT', 'B2-03', 'pcs', 1, NULL, 35000, 55000, 45000, 6),
  ('SKU-014', '06131-KVA-305', 'Kanvas Jok Scoopy', 'AHM', 'ori', 'Bodi', 'E2-01', 'pcs', 1, NULL, 68000, 100000, 85000, 4),
  ('SKU-015', '08111-KWB-601', 'Oli Gardan Vario', 'AHM', 'ori', 'Oli & Cairan', 'D2-01', 'btl', 12, 'box', 22000, 35000, 28000, 10);

-- Product compatibility
INSERT INTO product_compatibility (product_id, motor_model_id) VALUES
  ((SELECT id FROM products WHERE sku = 'SKU-001'), (SELECT id FROM motor_models WHERE brand = 'Honda' AND model = 'Beat FI' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-001'), (SELECT id FROM motor_models WHERE brand = 'Honda' AND model = 'Scoopy' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-001'), (SELECT id FROM motor_models WHERE brand = 'Honda' AND model = 'Vario 125' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-002'), (SELECT id FROM motor_models WHERE brand = 'Honda' AND model = 'Vario 125' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-002'), (SELECT id FROM motor_models WHERE brand = 'Honda' AND model = 'Vario 150' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-003'), (SELECT id FROM motor_models WHERE brand = 'Honda' AND model = 'Beat FI' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-003'), (SELECT id FROM motor_models WHERE brand = 'Honda' AND model = 'Scoopy' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-003'), (SELECT id FROM motor_models WHERE brand = 'Yamaha' AND model = 'NMAX 155' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-003'), (SELECT id FROM motor_models WHERE brand = 'Yamaha' AND model = 'Aerox 155' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-004'), (SELECT id FROM motor_models WHERE brand = 'Honda' AND model = 'Beat FI' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-004'), (SELECT id FROM motor_models WHERE brand = 'Honda' AND model = 'Scoopy' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-004'), (SELECT id FROM motor_models WHERE brand = 'Honda' AND model = 'PCX 150' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-005'), (SELECT id FROM motor_models WHERE brand = 'Yamaha' AND model = 'NMAX 155' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-005'), (SELECT id FROM motor_models WHERE brand = 'Yamaha' AND model = 'Aerox 155' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-006'), (SELECT id FROM motor_models WHERE brand = 'Honda' AND model = 'Scoopy' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-006'), (SELECT id FROM motor_models WHERE brand = 'Honda' AND model = 'Beat FI' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-007'), (SELECT id FROM motor_models WHERE brand = 'Honda' AND model = 'Vario 125' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-007'), (SELECT id FROM motor_models WHERE brand = 'Honda' AND model = 'PCX 150' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-008'), (SELECT id FROM motor_models WHERE brand = 'Honda' AND model = 'Vario 125' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-009'), (SELECT id FROM motor_models WHERE brand = 'Honda' AND model = 'Beat FI' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-010'), (SELECT id FROM motor_models WHERE brand = 'Honda' AND model = 'Vario 125' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-011'), (SELECT id FROM motor_models WHERE brand = 'Honda' AND model = 'Beat FI' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-012'), (SELECT id FROM motor_models WHERE brand = 'Yamaha' AND model = 'NMAX 155' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-012'), (SELECT id FROM motor_models WHERE brand = 'Yamaha' AND model = 'Aerox 155' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-013'), (SELECT id FROM motor_models WHERE brand = 'Yamaha' AND model = 'NMAX 155' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-014'), (SELECT id FROM motor_models WHERE brand = 'Honda' AND model = 'Scoopy' LIMIT 1)),
  ((SELECT id FROM products WHERE sku = 'SKU-015'), (SELECT id FROM motor_models WHERE brand = 'Honda' AND model = 'Vario 125' LIMIT 1));

-- Stock movements (contoh transaksi awal)
INSERT INTO stock_movements (moved_at, type, product_id, quantity, supplier, note, reason) VALUES
  (CURRENT_DATE - INTERVAL '7 days', 'masuk', (SELECT id FROM products WHERE sku = 'SKU-001'), 20, 'PT Honda Motor', 'Stok awal', NULL),
  (CURRENT_DATE - INTERVAL '7 days', 'masuk', (SELECT id FROM products WHERE sku = 'SKU-002'), 10, 'PT Astra Honda', 'Stok awal', NULL),
  (CURRENT_DATE - INTERVAL '7 days', 'masuk', (SELECT id FROM products WHERE sku = 'SKU-003'), 48, 'PT NGK Indonesia', 'Stok awal', NULL),
  (CURRENT_DATE - INTERVAL '5 days', 'keluar', (SELECT id FROM products WHERE sku = 'SKU-001'), 14, NULL, 'Servis rutin', NULL),
  (CURRENT_DATE - INTERVAL '5 days', 'keluar', (SELECT id FROM products WHERE sku = 'SKU-002'), 5, NULL, 'Servis CVT', NULL),
  (CURRENT_DATE - INTERVAL '3 days', 'keluar', (SELECT id FROM products WHERE sku = 'SKU-003'), 28, NULL, 'Penjualan part', NULL),
  (CURRENT_DATE - INTERVAL '1 days', 'koreksi', (SELECT id FROM products WHERE sku = 'SKU-005'), -1, NULL, 'Opname', 'Selisih stok');
