import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchProducts, fetchMovements } from '../lib/api'
import { formatRp, formatNum, formatDateTime } from '../lib/format'
import { stockStatus } from '../lib/types'
import type { Product, StockMovement } from '../lib/types'
import { PageHeader, ErrorBanner, StatusBadge } from '../components/ui'

const TYPE_META: Record<string, { label: string; icon: string; cls: string }> = {
  masuk: { label: 'Masuk', icon: 'input', cls: 'text-safe' },
  keluar: { label: 'Keluar', icon: 'output', cls: 'text-accent' },
  koreksi: { label: 'Koreksi', icon: 'edit_note', cls: 'text-tertiary' },
}

export default function Dashboard() {
  const [products, setProducts] = useState<Product[] | null>(null)
  const [movements, setMovements] = useState<StockMovement[] | null>(null)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    Promise.all([fetchProducts(), fetchMovements({ limit: 8 })])
      .then(([p, m]) => {
        if (!alive) return
        setProducts(p)
        setMovements(m)
      })
      .catch((e) => alive && setErr(String(e.message ?? e)))
    return () => {
      alive = false
    }
  }, [])

  if (err) return <ErrorBanner msg={err} />
  if (!products || !movements)
    return <p className="font-body-md text-ink-soft">Memuat dashboard…</p>

  const active = products.filter((p) => p.is_active)
  const value = active.reduce((s, p) => s + p.stock_base * (p.purchase_price ?? 0), 0)
  const low = active.filter((p) => stockStatus(p) !== 'safe').sort((a, b) => a.stock_base - b.stock_base)

  const cards = [
    { label: 'Jenis barang aktif', val: formatNum(active.length), sub: `${products.length - active.length} nonaktif`, icon: 'inventory_2' },
    { label: 'Nilai persediaan', val: formatRp(value), sub: 'berdasarkan harga beli', icon: 'payments' },
    { label: 'Stok menipis / habis', val: formatNum(low.length), sub: 'perlu restock', icon: 'warning', warn: low.length > 0 },
    { label: 'Transaksi tercatat', val: formatNum(movements.length), sub: 'terbaru', icon: 'receipt_long' },
  ]

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Ringkasan stok, nilai persediaan, dan aktivitas gudang."
        action={
          <Link to="/import" className="btn-secondary">
            <span className="material-symbols-outlined" aria-hidden>upload_file</span>Import data
          </Link>
        }
      />

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md" aria-label="Ringkasan">
        {cards.map((c) => (
          <div key={c.label} className="card p-gutter-md flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="font-label-md text-ink-soft">{c.label}</span>
              <span className={`material-symbols-outlined ${c.warn ? 'text-lowstock' : 'text-accent'}`} aria-hidden>
                {c.icon}
              </span>
            </div>
            <span className="font-headline-md text-ink tabular-nums">{c.val}</span>
            <span className="font-label-md text-ink-soft">{c.sub}</span>
          </div>
        ))}
      </section>

      <div className="grid lg:grid-cols-2 gap-gutter-lg">
        <section className="card overflow-hidden">
          <h2 className="font-title-lg text-ink px-gutter-md pt-gutter-md">Stok perlu perhatian</h2>
          {low.length === 0 ? (
            <p className="font-body-md text-ink-soft p-gutter-md">Semua stok aman. Tidak ada yang menipis.</p>
          ) : (
            <ul className="divide-y divide-line-soft mt-2">
              {low.slice(0, 8).map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-2 px-gutter-md py-3">
                  <div className="min-w-0">
                    <p className="font-title-md text-ink truncate">{p.name}</p>
                    <p className="font-mono-sm text-ink-soft">
                      {p.sku}
                      {p.shelf_location ? ` • Rak ${p.shelf_location}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-headline-md text-ink tabular-nums">
                      {formatNum(p.stock_base)} {p.base_unit}
                    </span>
                    <StatusBadge p={p} />
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="p-gutter-md">
            <Link to="/barang" className="btn-secondary w-full">Lihat semua barang</Link>
          </div>
        </section>

        <section className="card overflow-hidden">
          <h2 className="font-title-lg text-ink px-gutter-md pt-gutter-md">Transaksi terbaru</h2>
          {movements.length === 0 ? (
            <p className="font-body-md text-ink-soft p-gutter-md">Belum ada transaksi.</p>
          ) : (
            <ul className="divide-y divide-line-soft mt-2">
              {movements.map((m) => {
                const meta = TYPE_META[m.type]
                const sign = m.type === 'keluar' ? '−' : m.type === 'masuk' ? '+' : m.quantity >= 0 ? '+' : '−'
                return (
                  <li key={m.id} className="flex items-center gap-3 px-gutter-md py-3">
                    <span className={`material-symbols-outlined ${meta.cls}`} aria-hidden>{meta.icon}</span>
                    <div className="min-w-0 flex-1">
                      <p className="font-body-md text-ink truncate">
                        {m.products?.name ?? '—'}
                        {m.type === 'masuk' && m.supplier ? ` • ${m.supplier}` : ''}
                        {m.type === 'keluar' && m.destination ? ` • ${m.destination}` : ''}
                      </p>
                      <p className="font-label-md text-ink-soft">
                        {meta.label}
                        {m.reason ? ` — ${m.reason}` : ''} • {formatDateTime(m.created_at)}
                      </p>
                    </div>
                    <span className="font-title-md text-ink tabular-nums shrink-0">
                      {sign}
                      {formatNum(Math.abs(m.quantity))} {m.products?.base_unit ?? ''}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
          <div className="p-gutter-md">
            <Link to="/riwayat" className="btn-secondary w-full">Lihat riwayat lengkap</Link>
          </div>
        </section>
      </div>
    </>
  )
}
