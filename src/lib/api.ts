import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const env = (import.meta as any).env ?? {}
const url = env.VITE_SUPABASE_URL as string | undefined
const anonKey = env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isConfigured = Boolean(url && anonKey)

export const supabase: SupabaseClient | null =
  url && anonKey ? createClient(url, anonKey) : null

export function requireSupabase(): SupabaseClient {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY.')
  return supabase
}

export async function fetchProducts(): Promise<import('../lib/types').Product[]> {
  const { data, error } = await requireSupabase()
    .from('products')
    .select('*, product_compatibility(motor_model_id, motor_models(id, brand, model, year_from, year_to))')
    .order('name')
  if (error) throw error
  return (data ?? []) as import('../lib/types').Product[]
}

export async function fetchProduct(id: string): Promise<import('../lib/types').Product | null> {
  const { data, error } = await requireSupabase()
    .from('products')
    .select('*, product_compatibility(motor_model_id, motor_models(id, brand, model, year_from, year_to))')
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return (data as import('../lib/types').Product) ?? null
}

export async function createProduct(
  input: import('../lib/types').ProductInput,
  motorModelIds: string[],
): Promise<import('../lib/types').Product> {
  const sb = requireSupabase()
  const { data, error } = await sb.from('products').insert(input).select('id').single()
  if (error) throw error
  await setCompatibility(data.id, motorModelIds)
  return { ...(input as import('../lib/types').Product), id: data.id, stock_base: 0 }
}

export async function updateProduct(
  id: string,
  input: Partial<import('../lib/types').ProductInput>,
  motorModelIds: string[] | null,
): Promise<void> {
  const sb = requireSupabase()
  const { error } = await sb.from('products').update(input).eq('id', id)
  if (error) throw error
  if (motorModelIds) await setCompatibility(id, motorModelIds)
}

export async function setCompatibility(productId: string, motorModelIds: string[]): Promise<void> {
  const sb = requireSupabase()
  const { error: delErr } = await sb
    .from('product_compatibility')
    .delete()
    .eq('product_id', productId)
  if (delErr) throw delErr
  if (motorModelIds.length === 0) return
  const rows = motorModelIds.map((motor_model_id) => ({ product_id: productId, motor_model_id }))
  const { error } = await sb.from('product_compatibility').insert(rows)
  if (error) throw error
}

export async function hasMovements(productId: string): Promise<boolean> {
  const { count, error } = await requireSupabase()
    .from('stock_movements')
    .select('id', { count: 'exact', head: true })
    .eq('product_id', productId)
  if (error) throw error
  return (count ?? 0) > 0
}

/** Edit stok langsung: dihitung selisihnya lalu dicatat sebagai koreksi (alasan boleh kosong). */
export async function adjustStock(productId: string, newStock: number, reason: string): Promise<void> {
  const sb = requireSupabase()
  const { data: p, error: pe } = await sb
    .from('products')
    .select('stock_base')
    .eq('id', productId)
    .single()
  if (pe) throw pe
  const delta = newStock - Number(p.stock_base)
  if (delta === 0) return
  const { error } = await sb.from('stock_movements').insert({
    type: 'koreksi',
    product_id: productId,
    quantity: delta,
    reason: reason || null,
    note: 'Edit stok langsung',
  })
  if (error) throw error
}

export interface MovementItem {
  product_id: string
  quantity: number
  unit_price?: number | null
}

export interface MovementHeader {
  moved_at: string
  supplier?: string | null
  destination?: string | null
  note?: string | null
  reason?: string | null
}

/** Catat barang masuk / keluar (multi-baris). Trigger database yang mengubah stok & menolak stok minus. */
export async function createMovements(
  type: 'masuk' | 'keluar',
  header: MovementHeader,
  items: MovementItem[],
): Promise<void> {
  const rows = items.map((it) => ({
    moved_at: header.moved_at,
    type,
    product_id: it.product_id,
    quantity: it.quantity,
    unit_price: type === 'masuk' ? it.unit_price ?? null : null,
    supplier: type === 'masuk' ? header.supplier ?? null : null,
    destination: type === 'keluar' ? header.destination ?? null : null,
    note: header.note ?? null,
  }))
  const { error } = await requireSupabase().from('stock_movements').insert(rows)
  if (error) throw error
}

export interface MovementFilters {
  product_id?: string | null
  type?: 'masuk' | 'keluar' | 'koreksi' | '' | undefined
  from?: string
  to?: string
  limit?: number
}

export async function fetchMovements(f: MovementFilters = {}): Promise<import('../lib/types').StockMovement[]> {
  let q = requireSupabase()
    .from('stock_movements')
    .select('*, products(id, name, sku, base_unit, shelf_location)')
    .order('moved_at', { ascending: false })
    .order('created_at', { ascending: false })
  if (f.product_id) q = q.eq('product_id', f.product_id)
  if (f.type) q = q.eq('type', f.type)
  if (f.from) q = q.gte('moved_at', f.from)
  if (f.to) q = q.lte('moved_at', f.to)
  q = q.limit(f.limit ?? 500)
  const { data, error } = await q
  if (error) throw error
  return (data ?? []) as import('../lib/types').StockMovement[]
}

export async function fetchMotorModels(): Promise<import('../lib/types').MotorModel[]> {
  const { data, error } = await requireSupabase()
    .from('motor_models')
    .select('*')
    .order('brand')
    .order('model')
  if (error) throw error
  return (data ?? []) as import('../lib/types').MotorModel[]
}

export async function createMotorModels(rows: Omit<import('../lib/types').MotorModel, 'id'>[]): Promise<void> {
  const { error } = await requireSupabase().from('motor_models').insert(rows)
  if (error) throw error
}

export interface ItemCategory {
  id: string
  name: string
}

export async function fetchCategories(): Promise<ItemCategory[]> {
  const { data, error } = await requireSupabase()
    .from('item_categories')
    .select('*')
    .order('name')
  if (error) throw error
  return (data ?? []) as ItemCategory[]
}

export async function createCategory(name: string): Promise<void> {
  const { error } = await requireSupabase().from('item_categories').insert({ name: name.trim() })
  if (error) throw error
}

export async function updateCategory(id: string, name: string): Promise<void> {
  const { error } = await requireSupabase().from('item_categories').update({ name: name.trim() }).eq('id', id)
  if (error) throw error
}

export async function deleteCategory(id: string): Promise<void> {
  const { error } = await requireSupabase().from('item_categories').delete().eq('id', id)
  if (error) throw error
}

export async function importProducts(
  inputs: import('../lib/types').ProductInput[],
  initialStock: Record<string, number>,
): Promise<void> {
  const sb = requireSupabase()
  const { data, error } = await sb.from('products').insert(inputs).select('id, sku')
  if (error) throw error
  const rows = (data ?? [])
    .filter((r) => (initialStock[r.sku] ?? 0) > 0)
    .map((r) => ({
      type: 'masuk',
      product_id: r.id,
      quantity: initialStock[r.sku],
      note: 'Import awal',
      reason: 'Stok awal dari import',
    }))
  if (rows.length > 0) {
    const { error: mErr } = await sb.from('stock_movements').insert(rows)
    if (mErr) throw mErr
  }
}
