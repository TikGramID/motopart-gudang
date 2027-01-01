import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  fetchProducts,
  fetchMotorModels,
  fetchCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  createProduct,
  updateProduct,
  adjustStock,
  hasMovements,
  type ItemCategory,
} from '../lib/api'
import { formatNum } from '../lib/format'
import type { MotorModel, Product } from '../lib/types'
import {
  PageHeader,
  ErrorBanner,
  StatusBadge,
  Modal,
  Field,
  EmptyState,
} from '../components/ui'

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
  const [categories, setCategories] = useState<ItemCategory[]>([])
  const [err, setErr] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const [fKategori, setFKategori] = useState('')
  const [fMerek, setFMerek] = useState('')
  const [showNonActive, setShowNonActive] = useState(false)
  const [editing, setEditing] = useState<Product | 'new' | null>(null)
  const [stockEdit, setStockEdit] = useState<Product | null>(null)
  const [showCats, setShowCats] = useState(false)

  const reload = () =>
    fetchProducts()
      .then(setProducts)
      .catch((e) => setErr(String(e.message ?? e)))

  const reloadCats = () =>
    fetchCategories()
      .then(setCategories)
      .catch(() => {})

  useEffect(() => {
    reload()
    reloadCats()
    fetchMotorModels().then(setModels).catch(() => {})
  }, [])

  // Gabungan kategori dari tabel + kategori yang masih dipakai barang
  const kategoriOptions = useMemo(() => {
    const set = new Set<string>()
    categories.forEach((c) => set.add(c.name))
    ;(products ?? []).forEach((p) => {
      if (p.category) set.add(p.category)
    })
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'id'))
  }, [categories, products])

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
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button className="btn-secondary" onClick={() => setShowCats(true)}>
              <span className="material-symbols-outlined text-title-lg" aria-hidden>category</span>
              <span>Kelola jenis</span>
            </button>
            <button className="btn-primary" onClick={() => setEditing('new')}>
              <span className="material-symbols-outlined text-title-lg" aria-hidden>add</span>
              <span>Tambah barang</span>
            </button>
          </div>
        }
      />

      <ErrorBanner msg={err} />

      <section aria-label="Pencarian dan filter" className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col md:flex-row gap-gutter-md items-stretch md:items-end">
        <div className="flex-1">
          <Field label="Cari nama, part number, SKU, atau tipe motor">
            <div className="relative flex items-center">
              <span aria-hidden className="material-symbols-outlined absolute left-gutter-md text-light-on-surface-variant text-title-lg pointer-events-none">search</span>
              <input
                id="search-input"
                type="search"
                placeholder="Ketik misalnya: Beat, 06455, SKU-0142, atau kampas rem…"
                className="min-h-touch-min w-full rounded bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-body text-body-lg pl-11 pr-gutter-md focus:border-accent focus:ring-1 focus:ring-accent"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
          </Field>
        </div>
        <label className="flex flex-col gap-gutter-xs md:w-48">
          <span className="font-label text-label-md text-light-on-surface">Kategori</span>
          <select
            id="filter-kategori"
            className="min-h-touch-min rounded bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-body text-body-md px-gutter-md focus:border-accent focus:ring-1 focus:ring-accent"
            value={fKategori}
            onChange={(e) => setFKategori(e.target.value)}
          >
            <option value="">Semua kategori</option>
            {kategoriOptions.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-gutter-xs md:w-44">
          <span className="font-label text-label-md text-light-on-surface">Merek</span>
          <select
            id="filter-merek"
            className="min-h-touch-min rounded bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-body text-body-md px-gutter-md focus:border-accent focus:ring-1 focus:ring-accent"
            value={fMerek}
            onChange={(e) => setFMerek(e.target.value)}
          >
            <option value="">Semua merek</option>
            {brands.map((b) => <option key={b}>{b}</option>)}
          </select>
        </label>
      </section>

      <label className="flex items-center gap-gutter-sm min-h-touch-min font-body text-body-md text-light-on-surface-variant w-fit">
        <input
          type="checkbox"
          checked={showNonActive}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setShowNonActive(e.target.checked)}
          className="min-h-[18px] min-w-[18px] rounded border-light-outline text-accent"
        />
        Tampilkan barang nonaktif
      </label>

      {!products ? (
        <p className="font-body text-body-md text-light-on-surface-variant">Memuat barang…</p>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col gap-gutter-md">
          <EmptyState
            title={products.length === 0 ? 'Gudang masih kosong' : 'Barang tidak ditemukan'}
            body={
              products.length === 0
                ? 'Belum ada barang yang didata. Klik "Tambah barang" untuk mulai mengisi stok gudang.'
                : 'Tidak ada sparepart yang cocok dengan kata kunci atau filter tersebut. Coba periksa part number atau reset filter.'
            }
          />
          {products.length > 0 && (
            <button
              type="button"
              className="btn-secondary self-center"
              onClick={() => {
                setQ('')
                setFKategori('')
                setFMerek('')
              }}
            >
              Reset pencarian
            </button>
          )}
        </div>
      ) : (
        <div id="inventory-table-wrap" className="card-interactive overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[860px]">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th className="py-gutter-sm px-gutter-md">
                  <span className="font-label text-label-md text-light-on-surface-variant">Nama Barang &amp; Kode</span>
                </th>
                <th className="py-gutter-sm px-gutter-md">
                  <span className="font-label text-label-md text-light-on-surface-variant">Cocok untuk motor</span>
                </th>
                <th className="py-gutter-sm px-gutter-md">
                  <span className="font-label text-label-md text-light-on-surface-variant">Lokasi Rak</span>
                </th>
                <th className="py-gutter-sm px-gutter-md text-right">
                  <span className="font-label text-label-md text-light-on-surface-variant">Stok</span>
                </th>
                <th className="py-gutter-sm px-gutter-md">
                  <span className="font-label text-label-md text-light-on-surface-variant">Status</span>
                </th>
                <th className="py-gutter-sm px-gutter-md text-right">
                  <span className="font-label text-label-md text-light-on-surface-variant">Aksi cepat</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filtered.map((p) => (
                <tr
                  key={p.id}
                  className={`hover:bg-light-surface-container-low transition-colors duration-state-change ${p.is_active ? '' : 'opacity-60'}`}
                >
                  <td className="py-gutter-md px-gutter-md">
                    <span className="font-title text-title-md text-light-on-surface block">{p.name}</span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      {p.sku}
                      {p.part_number ? ` • ${p.part_number}` : ''}
                    </span>
                    {!p.is_active && <span className="ml-2 font-label text-label-md text-light-on-surface-variant">(nonaktif)</span>}
                  </td>
                  <td className="py-gutter-md px-gutter-md font-body text-body-md text-light-on-surface max-w-[220px]">
                    {compatText(p)}
                  </td>
                  <td className="py-gutter-md px-gutter-md">
                    <span className="font-mono text-mono-md text-light-on-surface bg-light-surface-container-low px-gutter-sm py-gutter-xs rounded">
                      {p.shelf_location ?? '—'}
                    </span>
                  </td>
                  <td className="py-gutter-md px-gutter-md text-right">
                    <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                      {formatNum(p.stock_base)} {p.base_unit}
                    </span>
                  </td>
                  <td className="py-gutter-md px-gutter-md">
                    <StatusBadge p={p} />
                  </td>
                  <td className="py-gutter-md px-gutter-md text-right">
                    <div className="flex items-center justify-end gap-gutter-sm">
                      <button type="button" className="btn-icon" title="Edit stok (koreksi)" onClick={() => setStockEdit(p)}>
                        <span className="material-symbols-outlined text-title-lg" aria-hidden>inventory</span>
                      </button>
                      <button type="button" className="btn-icon" title="Edit barang" onClick={() => setEditing(p)}>
                        <span className="material-symbols-outlined text-title-lg" aria-hidden>edit</span>
                      </button>
                      {!p.is_active ? (
                        <button type="button" disabled className="btn-secondary disabled:opacity-60 cursor-not-allowed">
                          Nonaktif
                        </button>
                      ) : p.stock_base > 0 ? (
                        <button type="button" className="btn-primary" onClick={() => nav(`/keluar?produk=${p.id}`)}>
                          Catat keluar
                        </button>
                      ) : (
                        <button type="button" disabled className="btn-secondary disabled:opacity-60 cursor-not-allowed">
                          Stok habis
                        </button>
                      )}
                    </div>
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
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            reload()
          }}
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
        />
      )}

      {showCats && (
        <CategoryModal
          categories={categories}
          usageCount={(name) => (products ?? []).filter((p) => p.category === name).length}
          onClose={() => setShowCats(false)}
          onChanged={reloadCats}
        />
      )}
    </>
  )
}

function ProductModal({
  product,
  models,
  categories,
  onClose,
  onSaved,
}: {
  product: Product | null
  models: MotorModel[]
  categories: ItemCategory[]
  onClose: () => void
  onSaved: () => void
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

  const katOptions = Array.from(
    new Set([...categories.map((c) => c.name), ...(f.category ? [f.category] : [])]),
  )

  async function save() {
    setLocalErr(null)
    if (!f.sku.trim() || !f.name.trim()) {
      setLocalErr('SKU dan nama barang wajib diisi.')
      return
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
          <select className="input" value={f.category} onChange={(e) => set('category', e.target.value)}>
            <option value="">—</option>
            {katOptions.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Lokasi rak">
          <input className="input font-mono" placeholder="A1-02" value={f.shelf_location} onChange={(e) => set('shelf_location', e.target.value)} />
        </Field>
        <Field label="Satuan dasar">
          <input className="input" placeholder="pcs / btl / set" value={f.base_unit} onChange={(e) => set('base_unit', e.target.value)} />
        </Field>
        <Field label="Isi per dus (konversi)">
          <div className="flex gap-gutter-sm">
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

      <Field label="Cocok untuk motor (pilih satu atau lebih)">
        <div className="max-h-44 overflow-y-auto rounded border border-light-outline-variant divide-y divide-light-outline-variant">
          {models.length === 0 && <p className="p-gutter-md font-body text-body-md text-light-on-surface-variant">Belum ada data motor.</p>}
          {models.map((m) => (
            <label key={m.id} className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm hover:bg-light-surface-container-low cursor-pointer">
              <input
                type="checkbox"
                checked={selected.includes(m.id)}
                onChange={(e) =>
                  setSelected((prev) => (e.target.checked ? [...prev, m.id] : prev.filter((x) => x !== m.id)))
                }
                className="min-h-[18px] min-w-[18px] rounded border-light-outline text-accent"
              />
              <span className="font-body text-body-md text-light-on-surface">
                {m.brand} {m.model}
                {m.year_from ? ` (${m.year_from}${m.year_to ? `–${m.year_to}` : '+'})` : ''}
              </span>
            </label>
          ))}
        </div>
      </Field>

      <div className="flex flex-wrap justify-between gap-gutter-sm">
        {product && (
          <button type="button" className="btn-danger" onClick={toggleActive} disabled={busy}>
            {product.is_active ? 'Nonaktifkan barang' : 'Aktifkan barang'}
          </button>
        )}
        <div className="flex gap-gutter-sm ml-auto">
          <button type="button" className="btn-secondary" onClick={onClose} disabled={busy}>Batal</button>
          <button type="button" className="btn-primary" onClick={save} disabled={busy}>
            {busy ? 'Menyimpan…' : 'Simpan barang'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

function CategoryModal({
  categories,
  usageCount,
  onClose,
  onChanged,
}: {
  categories: ItemCategory[]
  usageCount: (name: string) => number
  onClose: () => void
  onChanged: () => void
}) {
  const [newName, setNewName] = useState('')
  const [editId, setEditId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  function handleErr(e: any) {
    const msg = String(e.message ?? e)
    if (msg.includes('duplicate') || msg.includes('unique')) setErr('Jenis barang itu sudah ada.')
    else setErr(msg)
  }

  async function add() {
    const name = newName.trim()
    setErr(null)
    if (!name) return
    if (categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      setErr('Jenis barang itu sudah ada.')
      return
    }
    setBusy(true)
    try {
      await createCategory(name)
      setNewName('')
      onChanged()
    } catch (e: any) {
      handleErr(e)
    } finally {
      setBusy(false)
    }
  }

  async function rename() {
    if (!editId) return
    const name = editName.trim()
    setErr(null)
    if (!name) return
    if (categories.some((c) => c.id !== editId && c.name.toLowerCase() === name.toLowerCase())) {
      setErr('Jenis barang itu sudah ada.')
      return
    }
    setBusy(true)
    try {
      await updateCategory(editId, name)
      setEditId(null)
      onChanged()
    } catch (e: any) {
      handleErr(e)
    } finally {
      setBusy(false)
    }
  }

  async function remove(c: ItemCategory) {
    setErr(null)
    const used = usageCount(c.name)
    if (used > 0) {
      setErr(`"${c.name}" masih dipakai ${used} barang. Ganti kategori barang itu dulu, baru hapus jenisnya.`)
      return
    }
    if (!window.confirm(`Hapus jenis barang "${c.name}"?`)) return
    setBusy(true)
    try {
      await deleteCategory(c.id)
      onChanged()
    } catch (e: any) {
      setErr(String(e.message ?? e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title="Kelola jenis barang" onClose={onClose}>
      <ErrorBanner msg={err} />

      <div className="flex gap-gutter-sm items-end">
        <div className="flex-1">
          <Field label="Jenis barang baru">
            <input
              className="input"
              placeholder="mis. ban, aki, busi…"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  add()
                }
              }}
            />
          </Field>
        </div>
        <button type="button" className="btn-primary" onClick={add} disabled={busy || !newName.trim()}>
          Tambah
        </button>
      </div>

      {categories.length === 0 ? (
        <p className="font-body text-body-md text-light-on-surface-variant">
          Belum ada jenis barang. Tambahkan lewat kolom di atas.
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-light-outline-variant border border-light-outline-variant rounded overflow-hidden">
          {categories.map((c) => {
            const used = usageCount(c.name)
            return (
              <li key={c.id} className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm">
                {editId === c.id ? (
                  <>
                    <input
                      className="input flex-1"
                      value={editName}
                      autoFocus
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          rename()
                        }
                      }}
                    />
                    <button type="button" className="btn-primary" onClick={rename} disabled={busy}>Simpan</button>
                    <button type="button" className="btn-secondary" onClick={() => setEditId(null)} disabled={busy}>Batal</button>
                  </>
                ) : (
                  <>
                    <span className="font-body text-body-md text-light-on-surface flex-1 min-w-0 truncate">{c.name}</span>
                    <span className="font-label text-label-md text-light-on-surface-variant shrink-0 tabular-nums">
                      {used} barang
                    </span>
                    <button
                      type="button"
                      className="btn-icon"
                      title="Ubah nama"
                      onClick={() => {
                        setErr(null)
                        setEditId(c.id)
                        setEditName(c.name)
                      }}
                    >
                      <span className="material-symbols-outlined text-title-lg" aria-hidden>edit</span>
                    </button>
                    <button type="button" className="btn-icon" title="Hapus" onClick={() => remove(c)} disabled={busy}>
                      <span className="material-symbols-outlined text-title-lg" aria-hidden>delete</span>
                    </button>
                  </>
                )}
              </li>
            )
          })}
        </ul>
      )}

      <p className="font-body text-body-md text-light-on-surface-variant">
        Jenis barang dipakai sebagai pilihan saat menambah atau mengedit barang. Menghapus jenis tidak mengubah data barang yang sudah ada.
      </p>
    </Modal>
  )
}

function StockModal({
  product,
  onClose,
  onSaved,
}: {
  product: Product
  onClose: () => void
  onSaved: () => void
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
      setBusy(false)
    }
  }

  const delta = Number(val) - product.stock_base
  return (
    <Modal title="Edit stok" onClose={onClose}>
      <p className="font-body text-body-md text-light-on-surface-variant">
        {product.name} — stok saat ini <strong className="text-light-on-surface tabular-nums">{formatNum(product.stock_base)} {product.base_unit}</strong>.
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
        <p className="font-label text-label-md text-light-on-surface-variant">
          Selisih: <span className="tabular-nums">{delta > 0 ? '+' : '−'}{formatNum(Math.abs(delta))} {product.base_unit}</span>
        </p>
      )}
      <div className="flex gap-gutter-sm justify-end">
        <button className="btn-secondary" onClick={onClose} disabled={busy}>Batal</button>
        <button className="btn-primary" onClick={save} disabled={busy || delta === 0}>
          {busy ? 'Menyimpan…' : 'Simpan stok'}
        </button>
      </div>
    </Modal>
  )
}
