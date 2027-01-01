import { ReactNode } from 'react'
import { stockStatus, STATUS_LABEL } from '../lib/types'
import type { Product } from '../lib/types'

export function StatusBadge({ p }: { p: Pick<Product, 'stock_base' | 'min_stock'> }) {
  const s = stockStatus(p)
  const variant = s === 'safe' ? 'badge-safe' : s === 'low' ? 'badge-low' : 'badge-empty'
  const dot = s === 'safe' ? 'bg-status-safe' : s === 'low' ? 'bg-status-low' : 'bg-status-empty'
  return (
    <span role="status" className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full ${variant}`}>
      <span className={`badge-dot ${dot}`} aria-hidden />
      {STATUS_LABEL[s]}
    </span>
  )
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-gutter-md">
      <div>
        <h1 className="font-headline text-headline-lg text-light-on-surface">{title}</h1>
        {subtitle && <p className="font-body text-body-md text-light-on-surface-variant">{subtitle}</p>}
      </div>
      {action}
    </header>
  )
}

export function ErrorBanner({ msg }: { msg: string | null }) {
  if (!msg) return null
  return (
    <div role="alert" className="rounded bg-light-error-container text-light-on-error-container border border-light-error p-gutter-md flex items-start gap-gutter-sm font-body text-body-md">
      <span className="material-symbols-outlined text-title-lg text-light-error" aria-hidden>error</span>
      <span className="whitespace-pre-wrap">{msg}</span>
    </div>
  )
}

export function SuccessBanner({ msg }: { msg: string }) {
  return (
    <div role="status" className="bg-status-safe-bg text-on-status-safe-bg border border-status-safe rounded-md p-gutter-md flex items-center gap-gutter-sm">
      <span className="material-symbols-outlined text-title-lg" aria-hidden>check_circle</span>
      <p className="font-label text-label-lg">{msg}</p>
    </div>
  )
}

export function Modal({
  title,
  onClose,
  children,
  wide,
}: {
  title: string
  onClose: () => void
  children: ReactNode
  wide?: boolean
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-light-on-background/40 p-0 sm:p-gutter-md"
      onClick={onClose}
    >
      <div
        className={`w-full ${wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'} bg-light-surface-container-lowest border border-light-outline-variant rounded-md max-h-[92vh] overflow-y-auto rounded-b-none sm:rounded-b-md p-gutter-lg flex flex-col gap-gutter-md`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="flex items-center justify-between gap-gutter-md">
          <h2 className="font-title text-title-lg text-light-on-surface">{title}</h2>
          <button onClick={onClose} className="min-h-touch-min min-w-touch-min rounded hover:bg-light-surface-container-low" aria-label="Tutup">
            <span className="material-symbols-outlined text-title-lg" aria-hidden>close</span>
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Field({ label, children, required }: { label: string; children: ReactNode; required?: boolean }) {
  return (
    <label className="flex flex-col gap-gutter-xs">
      <span className="font-label text-label-md text-light-on-surface">
        {label}
        {required && <span className="text-light-error"> *</span>}
      </span>
      {children}
    </label>
  )
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
      <span className="material-symbols-outlined text-5xl text-light-on-surface-variant" aria-hidden>search_off</span>
      <h2 className="font-headline text-title-lg text-light-on-surface">{title}</h2>
      <p className="font-body text-body-md text-light-on-surface-variant max-w-md">{body}</p>
    </div>
  )
}

export function KpiCard({
  label,
  value,
  sub,
  icon,
  warn,
}: {
  label: string
  value: string
  sub: string
  icon: string
  warn?: boolean
}) {
  return (
    <article className="card-elevated">
      <header className="flex items-center justify-between gap-gutter-sm">
        <span className="font-label text-label-md text-light-on-surface-variant">{label}</span>
        <span className={`material-symbols-outlined text-title-lg ${warn ? 'text-status-low' : 'text-accent'}`} aria-hidden>
          {icon}
        </span>
      </header>
      <div>
        <p className="font-headline text-display-lg text-light-on-surface tabular-nums">{value}</p>
        <p className="font-body text-body-md text-light-on-surface-variant">{sub}</p>
      </div>
    </article>
  )
}

export function LowStockTable({ items, onViewAll }: { items: Product[]; onViewAll: () => void }) {
  return (
    <section className="flex flex-col gap-gutter-md">
      <div className="flex items-center justify-between gap-gutter-md">
        <h2 className="font-headline text-title-lg text-light-on-surface">Daftar stok menipis &amp; habis</h2>
        <button onClick={onViewAll} className="font-label text-label-lg text-light-primary hover:underline">
          Lihat semua barang
        </button>
      </div>
      <div className="card overflow-hidden">
        {items.length === 0 ? (
          <p className="p-gutter-md font-body text-body-md text-light-on-surface-variant">
            Semua stok aman. Tidak ada yang menipis.
          </p>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th className="py-gutter-sm px-gutter-md">
                  <span className="font-label text-label-md text-light-on-surface-variant">Barang</span>
                </th>
                <th className="py-gutter-sm px-gutter-md">
                  <span className="font-label text-label-md text-light-on-surface-variant">Rak</span>
                </th>
                <th className="py-gutter-sm px-gutter-md text-right">
                  <span className="font-label text-label-md text-light-on-surface-variant">Stok</span>
                </th>
                <th className="py-gutter-sm px-gutter-md">
                  <span className="font-label text-label-md text-light-on-surface-variant">Status</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {items.map((p) => (
                <tr key={p.id} className="hover:bg-light-surface-container-low transition-colors duration-state-change">
                  <td className="py-gutter-md px-gutter-md">
                    <span className="font-title text-title-md text-light-on-surface block">{p.name}</span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      {p.sku}
                      {p.part_number ? ` • ${p.part_number}` : ''}
                    </span>
                  </td>
                  <td className="py-gutter-md px-gutter-md">
                    <span className="font-mono text-mono-md text-light-on-surface">{p.shelf_location ?? '—'}</span>
                  </td>
                  <td className="py-gutter-md px-gutter-md text-right">
                    <span className="font-headline text-title-lg text-light-on-surface tabular-nums">
                      {p.stock_base} {p.base_unit}
                    </span>
                  </td>
                  <td className="py-gutter-md px-gutter-md">
                    <StatusBadge p={p} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  )
}

const TX_ICON_WRAP: Record<string, string> = {
  masuk: 'bg-status-safe-bg text-on-status-safe-bg',
  keluar: 'bg-status-empty-bg text-on-status-empty-bg',
  koreksi: 'bg-status-low-bg text-on-status-low-bg',
}

const TX_ICON: Record<string, string> = {
  masuk: 'move_to_inbox',
  keluar: 'outbox',
  koreksi: 'edit_note',
}

const TX_LABEL: Record<string, string> = {
  masuk: 'Masuk',
  keluar: 'Keluar',
  koreksi: 'Koreksi',
}

function formatTxTime(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const now = new Date()
  const startOf = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const dayDiff = Math.round((startOf(now) - startOf(d)) / 86400000)
  const time = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  if (dayDiff === 0) return `Hari ini, ${time}`
  if (dayDiff === 1) return `Kemarin, ${time}`
  return `${d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}, ${time}`
}

export interface TxItem {
  id: string
  type: 'masuk' | 'keluar' | 'koreksi'
  name: string
  shelf?: string | null
  supplier?: string | null
  destination?: string | null
  reason?: string | null
  quantity: number
  base_unit: string
  created_at: string
}

export function RecentTransactions({ items, onViewAll }: { items: TxItem[]; onViewAll: () => void }) {
  return (
    <section className="flex flex-col gap-gutter-md">
      <div className="flex items-center justify-between gap-gutter-md">
        <h2 className="font-headline text-title-lg text-light-on-surface">Transaksi terbaru</h2>
        <button onClick={onViewAll} className="font-label text-label-lg text-light-primary hover:underline">
          Lihat riwayat
        </button>
      </div>
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md divide-y divide-light-outline-variant">
        {items.length === 0 ? (
          <p className="p-gutter-md font-body text-body-md text-light-on-surface-variant text-center">
            Belum ada transaksi.
          </p>
        ) : (
          items.map((m) => {
            const sign = m.type === 'keluar' ? '−' : m.type === 'masuk' ? '+' : m.quantity >= 0 ? '+' : '−'
            const qtyCls = m.type === 'masuk' ? 'text-status-safe' : 'text-light-on-surface'
            return (
              <div key={m.id} className="p-gutter-md flex items-center justify-between gap-gutter-md">
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <div className={`w-10 h-10 rounded ${TX_ICON_WRAP[m.type]} flex items-center justify-center shrink-0`}>
                    <span className="material-symbols-outlined text-title-lg" aria-hidden>{TX_ICON[m.type]}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-title text-title-md text-light-on-surface truncate">{m.name}</p>
                    <p className="font-body text-body-md text-light-on-surface-variant truncate">
                      {TX_LABEL[m.type]}
                      {m.type === 'masuk' && m.supplier ? ` • ${m.supplier}` : ''}
                      {m.type === 'keluar' && m.destination ? ` • ${m.destination}` : ''}
                      {m.shelf ? ` • Rak ${m.shelf}` : ''}
                      {m.reason ? ` — ${m.reason}` : ''} • {formatTxTime(m.created_at)}
                    </p>
                  </div>
                </div>
                <span className={`font-headline text-title-lg tabular-nums shrink-0 ${qtyCls}`}>
                  {sign}{m.quantity} {m.base_unit}
                </span>
              </div>
            )
          })
        )}
      </div>
    </section>
  )
}
