export type PartType = 'ori' | 'oem' | 'aftermarket'
export type MovementType = 'masuk' | 'keluar' | 'koreksi'

export interface MotorModel {
  id: string
  brand: string
  model: string
  year_from: number | null
  year_to: number | null
}

export interface Compatibility {
  motor_model_id: string
  motor_models?: MotorModel | null
}

export interface Product {
  id: string
  sku: string
  part_number: string | null
  name: string
  brand: string | null
  part_type: PartType | null
  category: string | null
  shelf_location: string | null
  base_unit: string
  pack_size: number | null
  pack_unit: string | null
  purchase_price: number | null
  retail_price: number | null
  workshop_price: number | null
  min_stock: number
  stock_base: number
  is_active: boolean
  product_compatibility?: Compatibility[]
}

export interface StockMovement {
  id: string
  moved_at: string
  type: MovementType
  product_id: string
  quantity: number
  unit_price: number | null
  supplier: string | null
  destination: string | null
  reason: string | null
  note: string | null
  created_at: string
  products?: Pick<Product, 'id' | 'name' | 'sku' | 'base_unit' | 'shelf_location'> | null
}

export type ProductInput = Omit<Product, 'id' | 'stock_base' | 'product_compatibility' | 'created_at'>

export function stockStatus(p: Pick<Product, 'stock_base' | 'min_stock'>): 'safe' | 'low' | 'empty' {
  if (p.stock_base <= 0) return 'empty'
  if (p.stock_base <= p.min_stock) return 'low'
  return 'safe'
}

export const STATUS_LABEL: Record<'safe' | 'low' | 'empty', string> = {
  safe: 'Aman',
  low: 'Menipis',
  empty: 'Habis',
}
