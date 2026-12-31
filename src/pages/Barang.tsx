import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  fetchProducts,
  fetchMotorModels,
  createProduct,
  updateProduct,
  adjustStock,
  hasMovements,
} from '../lib/api'
import { formatNum, formatRp } from '../lib/format'
import type { MotorModel, Product } from '../lib/types'
import { PageHeader, ErrorBanner, StatusBadge, Modal, Field, EmptyState } from '../components/ui'

const PART_TYPES = [
  { v: 'ori', l: 'Ori (Original)' },
  { v: 'oem', l: 'OEM' },
  { v: 'aftermarket', l: 'Aftermarket' },
]

function compatText(p: Product): string {
  const list = (p.product_compatibility ?? [])
    .map((c) => c.motor_models)
    .filter(Boolean) as MotorModel[]
  if (list.length === 0) return '—'
  return list
    .slice(0, 3)
    .map((m) => `${m.brand} ${m.model}${m.year_from ? ` ${m.year_from}${m.year_to ? `–${m.year_to}` : '+'}` : ''}`)
    .join(', ') + (list.length > 3 ? ` +${list.length - 3}` : '')
}

function matchQuery(p: Product, q: string): boolean {
  if (!q) return true
  const tokens = q.toLowerCase().split(/\s+/).filter(Boolean)
  const hay = [
    p.name,
    p.sku,
    p.part_number ?? '',
    p.brand ?? '',
    p.category ?? '',
    ...(p.product_compatibility ?? []).map((c) =>
      c.motor_models ? `${c.motor_models.brand} ${c.motor_models.model}` : '',
    ),
  ]
    .join(' ')
    .toLowerCase()
  return tokens.every((t) => hay.includes(t))
}

export default function Barang() {
  const nav = useNavigate()
  const [products, setProducts] = useState<Product[] | null>(null)
  const [models, setModels] = useState<MotorModel[]>([])
  const [err, setErr] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const [fKategori, setFKategori] = useState('')
  const [fMerek, setFMerek] = useState('')
  const [showNonActive, setShowNonActive] = useState(false)
  const [editing, setEditing] = useState<Product | 'new' | null>(null)
  const [stockEdit, setStockEdit] = useState<Product | null>(null)

  const reload = () =>
    fetchProducts()
      .then(setProducts)
      .catch((e) => setErr(String(e.message ?? e)))

  useEffect(() => {
    reload()
    fetchMotorModels().then(setModels).catch(() => {})
  }, [])

  const categories = useMemo(
    () => Array.from(new Set((products ?? []).map((p) => p.category).filter(Boolean))) as string[],
    [products],
  )
  const brands = useMemo(
    () => Array.from(new Set((products ?? []).map((p) => p.brand).filter(Boolean))) as string[],
    [products],
  )

  const filtered = (products ?? []).filter(
    (p) =>
      (showNonActive || p.is_active) &&
      matchQuery(p, q.trim()) &&
      (!fKategori || p.category === fKategori) &&
      (!fMerek || p.brand === fMerek),
  )

  return (
    <>
      <PageHeader
        title="Daftar Barang"
        subtitle="Cari part, cek sisa stok dan lokasi rak, lalu langsung catat keluar."
        action={
          <button className="btn-primary" onClick={() => setEditing('new')}>
            <span className="material-symbols-outlined" aria-hidden>add</span>Tambah barang
          </button>
        }
      />

      <ErrorBanner msg={err} />

      <section className="card p-gutter-md flex flex-col md:flex-row gap-gutter-md md:items-end" aria-label="Pencarian dan filter">
        <div className="flex-1">
          <Field label="Cari nama, part number, SKU, atau tipe motor">
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-3 text-ink-soft pointer-events-none" aria-hidden>search</span>
              <input
                type="search"
                className="input pl-10"
                placeholder="Ketik misalnya: Beat, 06455, SKU-0142, atau kampas rem…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
          </Field>
        </div>
        <Field label="Kategori">
          <select className="input md:w-44" value={fKategori} onChange={(e) => setFKategori(e.target.value)}>
            <option value="">Semua kategori</option>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Merek part">
          <select className="input md:w-40" value={fMerek} onChange={(e) => setFMerek(e.target.value)}>
            <option value="">Semua merek</option>
            {brands.map((b) => <option key={b}>{b}</option>)}
          </select>
        </Field>
        <label className="flex items-center gap-2 min-h-touch-min font-body-md text-ink-soft">
          <input type="checkbox" checked={showNonActive} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setShowNonActive(e.target.checked)} />
          Tampilkan nonaktif
        </label>
      </section>

      {!products ? (
        <p className="font-body-md text-ink-soft">Memuat barang…</p>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Barang tidak ditemukan"
          body="Tidak ada sparepart yang cocok dengan kata kunci atau filter tersebut. Coba periksa part number atau reset filter."
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead className="bg-surface-low border-b border-line-soft">
              <tr>
                <th className="th">Nama Barang &amp; Kode</th>
                <th className="th">Cocok untuk motor</th>
                <th className="th">Lokasi Rak</th>
                <th className="th text-right">Stok</th>
                <th className="th">Status</th>
                <th className="th text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {filtered.map((p) => (
                <tr key={p.id} className={`hover:bg-surface-low transition-colors ${p.is_active ? '' : 'opacity-60'}`}>
                  <td className="td">
                    <span className="font-title-md text-ink block">{p.name}</span>
                    <span className="font-mono-sm text-ink-soft">
                      {p.sku}
                      {p.part_number ? ` • ${p.part_number}` : ''}
                    </span>
                    {!p.is_active && <span className="ml-2 font-label-md text-ink-soft">(nonaktif)</span>}
                  </td>
                  <td className="td font-body-md text-ink max-w-[220px]">{compatText(p)}</td>
                  <td className="td">
                    <span className="font-mono-md text-ink bg-surface-low px-2 py-1 rounded">
                      {p.shelf_location ?? '—'}
                    </span>
                  </td>
                  <td className="td text-right font-headline-md text-ink tabular-nums">
                    {formatNum(p.stock_base)} {p.base_unit}
                  </td>
                  <td className="td"><StatusBadge p={p} /></td>
                  <td className="td text-right whitespace-nowrap">
                    <button className="btn-secondary !min-h-9 !px-3 mr-1" onClick={() => setStockEdit(p)}>
                      Edit stok
                    </button>
                    <button className="btn-secondary !min-h-9 !px-3 mr-1" onClick={() => setEditing(p)}>
                      Edit
                    </button>
                    {p.is_active && p.stock_base > 0 && (
                      <button className="btn-primary !min-h-9 !px-3" onClick={() => nav('/keluar')}>
                        Catat keluar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <ProductModal
          product={editing === 'new' ? null : editing}
          models={models}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            reload()
          }}
          onError={(m) => setErr(m)}
        />
      )}

      {stockEdit && (
        <StockModal
          product={stockEdit}
          onClose={() => setStockEdit(null)}
          onSaved={() => {
            setStockEdit(null)
            reload()
          }}
          onError={(m) => setErr(m)}
        />
      )}
    </>
  )
}

function ProductModal({
  product,
  models,
  onClose,
  onSaved,
  onError,
}: {
  product: Product | null
  models: MotorModel[]
  onClose: () => void
  onSaved: () => void
  onError: (m: string) => void
}) {
  const [f, setF] = useState({
    sku: product?.sku ?? '',
    part_number: product?.part_number ?? '',
    name: product?.name ?? '',
    brand: product?.brand ?? '',
    part_type: product?.part_type ?? '',
    category: product?.category ?? '',
    shelf_location: product?.shelf_location ?? '',
    base_unit: product?.base_unit ?? 'pcs',
    pack_size: product?.pack_size?.toString() ?? '',
    pack_unit: product?.pack_unit ?? '',
    purchase_price: product?.purchase_price?.toString() ?? '',
    retail_price: product?.retail_price?.toString() ?? '',
    workshop_price: product?.workshop_price?.toString() ?? '',
    min_stock: product?.min_stock?.toString() ?? '0',
    is_active: product?.is_active ?? true,
  })
  const [selected, setSelected] = useState<string[]>(
    (product?.product_compatibility ?? []).map((c) => c.motor_model_id),
  )
  const [busy, setBusy] = useState(false)
  const [localErr, setLocalErr] = useState<string | null>(null)

  const set = (k: keyof typeof f, v: string | boolean) => setF((prev) => ({ ...prev, [k]: v }))

  async function save() {
    setLocalErr(null)
    if (!f.sku.trim() || !f.name.trim()) {
      setLocalErr('SKU dan nama barang wajib diisi.')
      return
    }
    if (product && !product.is_active && !f.is_active) {
      // tidak masalah
    }
    const num = (s: string) => (s.trim() === '' ? null : Number(s))
    const input = {
      sku: f.sku.trim(),
      part_number: f.part_number.trim() || null,
      name: f.name.trim(),
      brand: f.brand.trim() || null,
      part_type: (f.part_type || null) as Product['part_type'],
      category: f.category.trim() || null,
      shelf_location: f.shelf_location.trim() || null,
      base_unit: f.base_unit.trim() || 'pcs',
      pack_size: num(f.pack_size),
      pack_unit: f.pack_unit.trim() || null,
      purchase_price: num(f.purchase_price),
      retail_price: num(f.retail_price),
      workshop_price: num(f.workshop_price),
      min_stock: Number(f.min_stock) || 0,
      is_active: f.is_active,
    }
    setBusy(true)
    try {
      if (product) {
        await updateProduct(product.id, input, selected)
      } else {
        await createProduct(input, selected)
      }
      onSaved()
    } catch (e: any) {
      const msg = String(e.message ?? e)
      if (msg.includes('duplicate') || msg.includes('unique')) setLocalErr('SKU sudah dipakai barang lain. SKU harus unik.')
      else setLocalErr(msg)
      onError(null as any)
      setBusy(false)
    }
  }

  async function toggleActive() {
    if (!product) return
    setBusy(true)
    try {
      if (product.is_active) {
        const mv = await hasMovements(product.id)
        if (mv) {
          setLocalErr('Barang ini sudah punya transaksi, jadi tidak bisa dihapus — hanya bisa dinonaktifkan.')
          setBusy(false)
          return
        }
      }
      await updateProduct(product.id, { is_active: !product.is_active }, null)
      onSaved()
    } catch (e: any) {
      setLocalErr(String(e.message ?? e))
      setBusy(false)
    }
  }

  return (
    <Modal title={product ? 'Edit barang' : 'Tambah barang'} onClose={onClose} wide>
      <ErrorBanner msg={localErr} />
      <div className="grid sm:grid-cols-2 gap-gutter-md">
        <Field label="SKU" required>
          <input className="input font-mono" value={f.sku} onChange={(e) => set('sku', e.target.value)} />
        </Field>
        <Field label="Part number">
          <input className="input font-mono" value={f.part_number} onChange={(e) => set('part_number', e.target.value)} />
        </Field>
        <Field label="Nama barang" required>
          <input className="input" value={f.name} onChange={(e) => set('name', e.target.value)} />
        </Field>
        <Field label="Merek part">
          <input className="input" value={f.brand} onChange={(e) => set('brand', e.target.value)} list="brand-list" />
        </Field>
        <Field label="Jenis">
          <select className="input" value={f.part_type} onChange={(e) => set('part_type', e.target.value)}>
            <option value="">—</option>
            {PART_TYPES.map((t) => <option key={t.v} value={t.v}>{t.l}</option>)}
          </select>
        </Field>
        <Field label="Kategori">
          <input className="input" value={f.category} onChange={(e) => set('category', e.target.value)} list="kat-list" />
        </Field>
        <Field label="Lokasi rak">
          <input className="input font-mono" placeholder="A1-02" value={f.shelf_location} onChange={(e) => set('shelf_location', e.target.value)} />
        </Field>
        <Field label="Satuan dasar">
          <input className="input" placeholder="pcs / btl / set" value={f.base_unit} onChange={(e) => set('base_unit', e.target.value)} />
        </Field>
        <Field label="Isi per dus (konversi)">
          <div className="flex gap-2">
            <input className="input" type="number" min="1" placeholder="24" value={f.pack_size} onChange={(e) => set('pack_size', e.target.value)} />
            <input className="input" placeholder="dus" value={f.pack_unit} onChange={(e) => set('pack_unit', e.target.value)} />
          </div>
        </Field>
        <Field label="Stok minimum">
          <input className="input" type="number" min="0" value={f.min_stock} onChange={(e) => set('min_stock', e.target.value)} />
        </Field>
        <Field label="Harga beli (Rp)">
          <input className="input" type="number" min="0" value={f.purchase_price} onChange={(e) => set('purchase_price', e.target.value)} />
        </Field>
        <Field label="Harga eceran (Rp)">
          <input className="input" type="number" min="0" value={f.retail_price} onChange={(e) => set('retail_price', e.target.value)} />
        </Field>
        <Field label="Harga bengkel (Rp)">
          <input className="input" type="number" min="0" value={f.workshop_price} onChange={(e) => set('workshop_price', e.target.value)} />
        </Field>
        <Field label="Status">
          <select className="input" value={f.is_active ? '1' : '0'} onChange={(e) => set('is_active', e.target.value === '1')}>
            <option value="1">Aktif</option>
            <option value="0">Nonaktif</option>
          </select>
        </Field>
      </div>

      <datalist id="brand-list">{Array.from(new Set(models.map((m) => m.brand))).map((b) => <option key={b} value={b} />)}</datalist>
      <datalist id="kat-list"><option value="Rem" /><option value="Mesin & CVT" /><option value="Oli & Cairan" /><option value="Kelistrikan" /><option value="Bodi" /></datalist>

      <Field label="Cocok untuk motor (pilih satu atau lebih)">
        <div className="max-h-44 overflow-y-auto rounded border border-line-soft divide-y divide-line-soft">
          {models.length === 0 && <p className="p-3 font-body-md text-ink-soft">Belum ada data motor.</p>}
          {models.map((m) => (
            <label key={m.id} className="flex items-center gap-2 px-3 py-2 hover:bg-surface-low cursor-pointer">
              <input
                type="checkbox"
                checked={selected.includes(m.id)}
                onChange={(e) =>
                  setSelected((prev) => (e.target.checked ? [...prev, m.id] : prev.filter((x) => x !== m.id)))
                }
              />
              <span className="font-body-md text-ink">
                {m.brand} {m.model}
                {m.year_from ? ` (${m.year_from}${m.year_to ? `–${m.year_to}` : '+}'}` : ''}
              </span>
            </label>
          ))}
        </div>
      </Field>

      <div className="flex flex-wrap justify-between gap-2">
        {product && (
          <button type="button" className="btn-danger" onClick={toggleActive} disabled={busy}>
            {product.is_active ? 'Nonaktifkan barang' : 'Aktifkan barang'}
          </button>
        )}
        <div className="flex gap-2 ml-auto">
          <button type="button" className="btn-secondary" onClick={onClose} disabled={busy}>Batal</button>
          <button type="button" className="btn-primary" onClick={save} disabled={busy}>
            {busy ? 'Menyimpan…' : 'Simpan barang'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

function StockModal({
  product,
  onClose,
  onSaved,
  onError,
}: {
  product: Product
  onClose: () => void
  onSaved: () => void
  onError: (m: string) => void
}) {
  const [val, setVal] = useState(String(product.stock_base))
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [localErr, setLocalErr] = useState<string | null>(null)

  async function save() {
    setLocalErr(null)
    const n = Number(val)
    if (!Number.isFinite(n) || n < 0) {
      setLocalErr('Stok baru tidak valid. Stok tidak boleh minus.')
      return
    }
    setBusy(true)
    try {
      await adjustStock(product.id, n, reason.trim())
      onSaved()
    } catch (e: any) {
      const msg = String(e.message ?? e)
      setLocalErr(msg.includes('negative') || msg.includes('minus') ? 'Stok tidak boleh minus.' : msg)
      onError(null as any)
      setBusy(false)
    }
  }

  const delta = Number(val) - product.stock_base
  return (
    <Modal title="Edit stok" onClose={onClose}>
      <p className="font-body-md text-ink-soft">
        {product.name} — stok saat ini <strong className="text-ink tabular-nums">{formatNum(product.stock_base)} {product.base_unit}</strong>.
        Perubahan otomatis dicatat sebagai koreksi.
      </p>
      <ErrorBanner msg={localErr} />
      <Field label={`Stok baru (${product.base_unit})`} required>
        <input className="input tabular-nums" type="number" min="0" value={val} onChange={(e) => setVal(e.target.value)} />
      </Field>
      <Field label="Alasan (boleh dikosongkan)">
        <input className="input" placeholder="mis. stok opname" value={reason} onChange={(e) => setReason(e.target.value)} />
      </Field>
      {Number.isFinite(delta) && delta !== 0 && (
        <p className="font-label-md text-ink-soft">
          Selisih: <span className="tabular-nums">{delta > 0 ? '+' : '−'}{formatNum(Math.abs(delta))} {product.base_unit}</span>
        </p>
      )}
      <div className="flex gap-2 justify-end">
        <button className="btn-secondary" onClick={onClose} disabled={busy}>Batal</button>
        <button className="btn-primary" onClick={save} disabled={busy || delta === 0}>
          {busy ? 'Menyimpan…' : 'Simpan stok'}
        </button>
      </div>
    </Modal>
  )
}
