import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { fetchProducts, fetchMovements } from '../lib/api'
import { formatNum, formatRp } from '../lib/format'
import type { Product, StockMovement } from '../lib/types'
import {
  PageHeader,
  ErrorBanner,
  KpiCard,
  LowStockTable,
  RecentTransactions,
  type TxItem,
} from '../components/ui'

export default function Dashboard() {
  const nav = useNavigate()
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
    return <p className="font-body text-body-md text-light-on-surface-variant">Memuat dashboard…</p>

  const active = products.filter((p) => p.is_active)
  const value = active.reduce((s, p) => s + p.stock_base * (p.purchase_price ?? 0), 0)
  const low = active.filter((p) => p.stock_base > 0 && p.stock_base <= p.min_stock)
  const empty = active.filter((p) => p.stock_base <= 0)
  const needsAttention = low.length + empty.length

  const txItems: TxItem[] = movements.map((m) => ({
    id: m.id,
    type: m.type,
    name: m.products?.name ?? 'Barang tak dikenal',
    shelf: m.products?.shelf_location ?? null,
    supplier: m.supplier,
    destination: m.destination,
    reason: m.reason,
    quantity: Math.abs(m.quantity),
    base_unit: m.products?.base_unit ?? '',
    created_at: m.created_at,
  }))

  return (
    <>
      <PageHeader
        title="Dashboard Gudang"
        subtitle="Ringkasan stok sparepart dan pergerakan barang hari ini."
        action={
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <Link to="/barang" className="btn-secondary">
              <span className="material-symbols-outlined text-title-lg" aria-hidden>search</span>
              <span>Cari part</span>
            </Link>
            <Link to="/keluar" className="btn-primary">
              <span className="material-symbols-outlined text-title-lg" aria-hidden>outbox</span>
              <span>Catat barang keluar</span>
            </Link>
          </div>
        }
      />

      {/* KPI Ringkasan */}
      <section aria-label="Ringkasan inventaris" className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
        <KpiCard
          label="Jumlah jenis barang"
          value={formatNum(active.length)}
          sub={products.length - active.length > 0 ? `${products.length - active.length} nonaktif di gudang` : 'SKU aktif di seluruh rak'}
          icon="inventory_2"
        />
        <KpiCard
          label="Nilai persediaan"
          value={formatRp(value)}
          sub="Estimasi modal seluruh stok aktif"
          icon="payments"
        />
        <KpiCard
          label="Perlu perhatian"
          value={formatNum(needsAttention)}
          sub={`${low.length} stok menipis, ${empty.length} stok habis`}
          icon="warning"
          warn={needsAttention > 0}
        />
      </section>

      {/* Dua kolom: Stok Menipis & Transaksi Terbaru */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        <div className="xl:col-span-7">
          <LowStockTable
            items={[...empty, ...low].sort((a, b) => a.stock_base - b.stock_base).slice(0, 8)}
            onViewAll={() => nav('/barang')}
          />
        </div>
        <div className="xl:col-span-5">
          <RecentTransactions items={txItems} onViewAll={() => nav('/riwayat')} />
        </div>
      </div>
    </>
  )
}
