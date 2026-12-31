-- MotoPart Gudang - Supabase Schema
-- Jalankan di SQL Editor dashboard Supabase kamu

-- ============================================================================
-- TABLES
-- ============================================================================

CREATE TABLE IF NOT EXISTS motor_models (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand text NOT NULL,
  model text NOT NULL,
  year_from smallint,
  year_to smallint,
  created_at timestamptz DEFAULT now(),
  UNIQUE (brand, model, year_from, year_to)
);

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sku text UNIQUE NOT NULL,
  part_number text,
  name text NOT NULL,
  brand text,
  part_type text CHECK (part_type IN ('ori', 'oem', 'aftermarket')),
  category text,
  shelf_location text,
  base_unit text DEFAULT 'pcs' NOT NULL,
  pack_size smallint,
  pack_unit text,
  purchase_price numeric(12,2),
  retail_price numeric(12,2),
  workshop_price numeric(12,2),
  min_stock smallint DEFAULT 0 NOT NULL,
  stock_base integer DEFAULT 0 NOT NULL,
  is_active boolean DEFAULT true NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS product_compatibility (
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  motor_model_id uuid REFERENCES motor_models(id) ON DELETE CASCADE,
  PRIMARY KEY (product_id, motor_model_id)
);

CREATE TABLE IF NOT EXISTS stock_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  moved_at date NOT NULL DEFAULT CURRENT_DATE,
  type text CHECK (type IN ('masuk', 'keluar', 'koreksi')) NOT NULL,
  product_id uuid REFERENCES products(id) NOT NULL,
  quantity integer NOT NULL,
  unit_price numeric(12,2),
  supplier text,
  destination text,
  reason text,
  note text,
  created_at timestamptz DEFAULT now()
);

-- ============================================================================
-- TRIGGERS & CONSTRAINTS
-- ============================================================================

-- Stok tidak boleh minus
ALTER TABLE products ADD CONSTRAINT chk_stock_non_negative CHECK (stock_base >= 0);

-- Trigger untuk update stok_base saat ada movement
CREATE OR REPLACE FUNCTION fn_update_stock_base() RETURNS trigger AS $$
BEGIN
  IF NEW.type IN ('masuk', 'keluar') THEN
    UPDATE products
    SET stock_base = CASE
      WHEN NEW.type = 'masuk' THEN stock_base + NEW.quantity
      ELSE stock_base - NEW.quantity
    END
    WHERE id = NEW.product_id;
  ELSIF NEW.type = 'koreksi' THEN
    UPDATE products
    SET stock_base = stock_base + NEW.quantity
    WHERE id = NEW.product_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_after_insert_stock_movement ON stock_movements;
CREATE TRIGGER trg_after_insert_stock_movement
AFTER INSERT ON stock_movements
FOR EACH ROW EXECUTE FUNCTION fn_update_stock_base();

-- Validasi: quantity keluar/koreksi tidak boleh negatif
ALTER TABLE stock_movements ADD CONSTRAINT chk_qty_positive CHECK (quantity > 0);
ALTER TABLE stock_movements ADD CONSTRAINT chk_qty_positive_keluar CHECK (NOT (type = 'keluar' AND quantity < 0));

-- Indexes untuk performa
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_products_name ON products USING gin(to_tsvector('indonesian', name));
CREATE INDEX IF NOT EXISTS idx_stock_movements_product_id ON stock_movements(product_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_moved_at ON stock_movements(moved_at DESC);
CREATE INDEX IF NOT EXISTS idx_product_compatibility_product_id ON product_compatibility(product_id);
CREATE INDEX IF NOT EXISTS idx_product_compatibility_motor_model_id ON product_compatibility(motor_model_id);

-- ============================================================================
-- RLS (Row Level Security) — disabled untuk demo tanpa login
-- ============================================================================

ALTER TABLE motor_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_compatibility ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read for all" ON motor_models FOR SELECT USING (true);
CREATE POLICY "Enable all" ON motor_models USING (true);
CREATE POLICY "Enable read for all" ON products FOR SELECT USING (true);
CREATE POLICY "Enable all" ON products USING (true);
CREATE POLICY "Enable read for all" ON product_compatibility FOR SELECT USING (true);
CREATE POLICY "Enable all" ON product_compatibility USING (true);
CREATE POLICY "Enable read for all" ON stock_movements FOR SELECT USING (true);
CREATE POLICY "Enable all" ON stock_movements USING (true);
