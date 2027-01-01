import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { fetchProducts, fetchMovements, createMovements } from '../lib/api'
import { todayISO, formatNum } from '../lib/format'
import type { Product, StockMovement } from '../lib/types'
import { PageHeader, ErrorBanner, Field, Modal, SuccessBanner } from '../components/ui'

interface Line {
  product_id: string
  qty: string
}

export default function Keluar() {
  const [params] = useSearchParams()
  const preselect = params.get('produk')
  const [products, setProducts] = useState<Product[] | null>(null)
  const [movements, setMovements] = useState<StockMovement[] | null>(null)
  const [date, setDate] = useState(todayISO())
  const [destination, setDestination] = useState('')
  const [lines, setLines] = useState<Line[]>(
    preselect ? [{ product_id: preselect, qty: '1' }] : [{ product_id: '', qty: '' }],
  )
  const [searchQ, setSearchQ] = useState('')
  const [showResults, setShowResults] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [ok, setOk] = useState<string | null>(null)
  const [detail, setDetail] = useState<{ name: string; qty: number; unit: string; stock: number }[] | null>(null)
  const okTimer = useRef<number>()

  useEffect(() => {
    Promise.all([fetchProducts(), fetchMovements({ limit: 300 }).catch(() => [])])
      .then(([p, m]) => {
        setProducts(p)
        setMovements(m as StockMovement[])
      })
      .catch((e: any) => setErr(String(e.message ?? e)))
    return () => window.clearTimeout(okTimer.current)
  }, [])

  const active = useMemo(() => (products ?? []).filter((p) => p.is_active), [products])

  function setLine(i: number, patch: Partial<Line>) {
    setLines((prev) => prev.map((l, j) => (j === i ? { ...l, ...patch } : l)))
  }

  function addProduct(id: string) {
    setLines((prev) => {
      if (prev.some((l) => l.product_id === id)) return prev
      const emptyIdx = prev.findIndex((l) => !l.product_id)
      if (emptyIdx >= 0) {
        const next = [...prev]
        next[emptyIdx] = { product_id: id, qty: '1' }
        return next
      }
      return [...prev, { product_id: id, qty: '1' }]
    })
    setSearchQ('')
    setShowResults(false)
  }

  const results = useMemo(() => {
    const t = searchQ.trim().toLowerCase()
    if (!t) return []
    return active
      .filter((p) => p.stock_base > 0)
      .filter((p) =>
        [
          p.name,
          p.sku,
          p.part_number ?? '',
          ...(p.product_compatibility ?? []).map((c) =>
            c.motor_models ? `${c.motor_models.brand} ${c.motor_models.model}` : '',
          ),
        ]
          .join(' ')
          .toLowerCase()
          .includes(t),
      )
      .slice(0, 8)
  }, [searchQ, active])

  const popular = useMemo(() => {
    if (!movements) return []
    const counts = new Map<string, number>()
    for (const m of movements) {
      if (m.type !== 'keluar') continue
      counts.set(m.product_id, (counts.get(m.product_id) ?? 0) + Math.abs(m.quantity))
    }
    const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1])
    const out: Product[] = []
    for (const [pid] of ranked) {
      const p = active.find((x) => x.id === pid)
      if (p && p.stock_base > 0 && !lines.some((l) => l.product_id === pid)) out.push(p)
      if (out.length >= 2) break
    }
    return out
  }, [movements, active, lines])

  const validLines = lines.filter((l) => l.product_id && Number(l.qty) > 0)

  const overStock = validLines
    .map((l) => {
      const p = active.find((x) => x.id === l.product_id)
      return p && Number(l.qty) > p.stock_base
        ? { name: p.name, have: p.stock_base, want: Number(l.qty), unit: p.base_unit }
        : null
    })
    .filter(Boolean) as { name: string; have: number; want: number; unit: string }[]

  async function submit() {
    setErr(null)
    setOk(null)
    if (validLines.length === 0) {
      setErr('Pilih minimal satu barang dengan jumlah lebih dari 0.')
      return
    }
    const ids = validLines.map((l) => l.product_id)
    if (new Set(ids).size !== ids.length) {
      setErr('Ada barang yang sama muncul lebih dari satu baris. Gabungkan jumlahnya.')
      return
    }
    setBusy(true)
    try {
      await createMovements(
        'keluar',
        { moved_at: date, destination: destination.trim() || null, note: null },
        validLines.map((l) => ({ product_id: l.product_id, quantity: Math.round(Number(l.qty)) })),
      )
      setDetail(
        validLines.map((l) => {
          const p = active.find((x) => x.id === l.product_id)
          return {
            name: p?.name ?? '',
            qty: Math.round(Number(l.qty)),
            unit: p?.base_unit ?? '',
            stock: (p?.stock_base ?? 0) - Math.round(Number(l.qty)),
          }
        }),
      )
      setLines([{ product_id: '', qty: '' }])
      setDestination('')
      setOk('Barang keluar berhasil disimpan. Stok gudang telah diperbarui.')
      okTimer.current = window.setTimeout(() => setOk(null), 5000)
    } catch (e: any) {
      const msg = String(e.message ?? e)
      setErr(msg.includes('negative') || msg.includes('check') ? 'Stok tidak mencukupi — stok tidak boleh minus.' : msg)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Catat Barang Keluar"
        subtitle="Cari part, atur jumlah keluar dengan tombol +/- , lalu simpan transaksi."
      />

      {ok && <SuccessBanner msg={ok} />}
      <ErrorBanner msg={err} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        {/* Kiri: Cari & Daftar Item Keluar */}
        <section className="xl:col-span-8 flex flex-col gap-gutter-md">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm relative">
            <Field label="Tambah barang ke daftar keluar">
              <div className="relative flex items-center">
                <span aria-hidden className="material-symbols-outlined absolute left-gutter-md text-light-on-surface-variant text-title-lg pointer-events-none">search</span>
                <input
                  type="search"
                  placeholder="Cari nama part, part number, atau SKU…"
                  className="min-h-touch-min w-full rounded bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-body text-body-lg pl-11 pr-gutter-md focus:border-accent focus:ring-1 focus:ring-accent"
                  value={searchQ}
                  onChange={(e) => {
                    setSearchQ(e.target.value)
                    setShowResults(true)
                  }}
                  onFocus={() => setShowResults(true)}
                  onBlur={() => window.setTimeout(() => setShowResults(false), 150)}
                />
              </div>
            </Field>

            {showResults && searchQ.trim() && (
              <div className="absolute left-gutter-md right-gutter-md top-full z-20 mt-1 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden max-h-72 overflow-y-auto shadow-lg">
                {results.length === 0 ? (
                  <p className="p-gutter-md font-body text-body-md text-light-on-surface-variant">
                    Tidak ada barang cocok dengan “{searchQ}”.
                  </p>
                ) : (
                  results.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onMouseDown={() => addProduct(p.id)}
                      className="w-full flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm text-left hover:bg-light-surface-container-low transition-colors duration-state-change border-b border-light-outline-variant last:border-b-0"
                    >
                      <span className="min-w-0">
                        <span className="font-title text-title-md text-light-on-surface block truncate">{p.name}</span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant block truncate">
                          {p.sku}
                          {p.part_number ? ` • ${p.part_number}` : ''}
                        </span>
                      </span>
                      <span className="text-right shrink-0">
                        <span className="font-mono text-mono-md text-light-on-surface block">
                          {p.shelf_location ?? '—'}
                        </span>
                        <span className="font-label text-label-md text-light-on-surface-variant tabular-nums block">
                          stok {formatNum(p.stock_base)} {p.base_unit}
                        </span>
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}

            {popular.length > 0 && (
              <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface-variant">Sering diambil:</span>
                {popular.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="min-h-touch-min px-gutter-md rounded bg-light-surface-container-low text-light-on-surface font-label text-label-md hover:bg-light-surface-container transition-colors duration-state-change"
                    onClick={() => addProduct(p.id)}
                  >
                    + {p.name} (Rak {p.shelf_location ?? '—'})
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Daftar Item Dipilih */}
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md divide-y divide-light-outline-variant">
            {lines.map((l, i) => {
              const p = active.find((x) => x.id === l.product_id)
              const qty = Number(l.qty) || 0
              const over = p ? qty > p.stock_base : false
              return (
                <div key={i} className="p-gutter-md flex flex-col gap-gutter-sm">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                    <div className="min-w-0">
                      {p ? (
                        <>
                          <h2 className="font-title text-title-md text-light-on-surface">{p.name}</h2>
                          <p className="font-mono text-mono-sm text-light-on-surface-variant">
                            {p.sku} • Rak {p.shelf_location ?? '—'} • Stok tersedia:{' '}
                            <strong className="text-light-on-surface">
                              {formatNum(p.stock_base)} {p.base_unit}
                            </strong>
                          </p>
                        </>
                      ) : (
                        <select
                          className="input min-w-[220px]"
                          value=""
                          onChange={(e) => setLine(i, { product_id: e.target.value, qty: '1' })}
                          aria-label="Pilih barang"
                        >
                          <option value="">— Pilih barang —</option>
                          {active
                            .filter((x) => x.stock_base > 0)
                            .map((x) => (
                              <option key={x.id} value={x.id}>
                                {x.name} ({x.sku}) — stok {formatNum(x.stock_base)} {x.base_unit}
                              </option>
                            ))}
                        </select>
                      )}
                    </div>

                    {p && (
                      <div className="flex items-center gap-gutter-sm">
                        <button
                          type="button"
                          aria-label={`Kurangi jumlah ${p.name}`}
                          className="btn-icon"
                          disabled={qty <= 1}
                          onClick={() => setLine(i, { qty: String(Math.max(1, qty - 1)) })}
                        >
                          <span className="material-symbols-outlined text-title-lg" aria-hidden>remove</span>
                        </button>
                        <span className="font-headline text-headline-md text-light-on-surface tabular-nums min-w-[48px] text-center">
                          {qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Tambah jumlah ${p.name}`}
                          className="btn-icon"
                          disabled={over || qty >= p.stock_base}
                          onClick={() => setLine(i, { qty: String(qty + 1) })}
                        >
                          <span className="material-symbols-outlined text-title-lg" aria-hidden>add</span>
                        </button>
                        <button
                          type="button"
                          className="min-h-touch-min min-w-touch-min rounded hover:bg-light-surface-container-low text-light-on-surface-variant disabled:opacity-40"
                          onClick={() => setLines((prev) => prev.filter((_, j) => j !== i))}
                          disabled={lines.length === 1}
                          aria-label="Hapus baris"
                        >
                          <span className="material-symbols-outlined text-title-lg" aria-hidden>delete</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {over && p && (
                    <p className="font-label text-label-md text-light-error" role="alert">
                      Stok tidak cukup (maksimal {formatNum(p.stock_base)} {p.base_unit} di rak {p.shelf_location ?? '—'}).
                    </p>
                  )}
                </div>
              )
            })}
          </div>

          <button
            type="button"
            className="btn-secondary self-start"
            onClick={() => setLines((prev) => [...prev, { product_id: '', qty: '' }])}
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden>add</span>
            Tambah baris
          </button>
        </section>

        {/* Kanan: Ringkasan & Simpan */}
        <aside className="xl:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md xl:sticky xl:top-gutter-lg">
          <h2 className="font-headline text-title-lg text-light-on-surface">Ringkasan barang keluar</h2>

          <div className="flex flex-col gap-gutter-sm bg-light-surface-container-low rounded p-gutter-md">
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface-variant">Jumlah jenis part</span>
              <span className="font-title text-title-md text-light-on-surface tabular-nums">{validLines.length} jenis</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface-variant">Total unit keluar</span>
              <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                {validLines.reduce((s, l) => s + Math.round(Number(l.qty)), 0)} unit
              </span>
            </div>
          </div>

          <Field label="Tanggal" required>
            <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>

          <Field label="Catatan / Tujuan (opsional)">
            <input
              type="text"
              placeholder="Contoh: Bengkel Mitra / Servis Harian"
              className="input"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
            />
          </Field>

          <button
            type="button"
            className="btn-primary w-full"
            onClick={submit}
            disabled={busy || overStock.length > 0 || validLines.length === 0}
          >
            {busy ? 'Menyimpan…' : 'Simpan barang keluar'}
          </button>
        </aside>
      </div>

      {detail && (
        <Modal title="Barang keluar tersimpan" onClose={() => setDetail(null)}>
          <ul className="flex flex-col gap-gutter-xs font-body text-body-md text-light-on-surface">
            {detail.map((d, i) => (
              <li key={i} className="tabular-nums">
                • {d.name} — −{formatNum(d.qty)} {d.unit} (sisa {formatNum(d.stock)})
              </li>
            ))}
          </ul>
          <button className="btn-primary" onClick={() => setDetail(null)}>
            Tutup
          </button>
        </Modal>
      )}
    </>
  )
}
