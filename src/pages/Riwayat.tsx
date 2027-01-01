import { useEffect, useRef, useState } from 'react'
import { fetchMovements } from '../lib/api'
import { formatDateTime, formatNum } from '../lib/format'
import type { StockMovement } from '../lib/types'
import { PageHeader, ErrorBanner, EmptyState, Field, SuccessBanner } from '../components/ui'

const TYPE_META: Record<string, { label: string; icon: string; cls: string }> = {
  masuk: { label: 'Masuk', icon: 'move_to_inbox', cls: 'text-status-safe' },
  keluar: { label: 'Keluar', icon: 'outbox', cls: 'text-accent' },
  koreksi: { label: 'Koreksi', icon: 'edit_note', cls: 'text-light-tertiary' },
}

interface Filters {
  type?: 'masuk' | 'keluar' | 'koreksi' | ''
  from?: string
  to?: string
}

export default function Riwayat() {
  const [movements, setMovements] = useState<StockMovement[] | null>(null)
  const [all, setAll] = useState<StockMovement[]>([])
  const [filters, setFilters] = useState<Filters>({})
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [ok, setOk] = useState<string | null>(null)
  const okTimer = useRef<number>()

  async function load() {
    const result = await fetchMovements({ limit: 500 })
    setAll(result)
    return result
  }

  useEffect(() => {
    let alive = true
    load()
      .then((r) => alive && setMovements(r))
      .catch((e) => alive && setErr(String(e.message ?? e)))
    return () => {
      alive = false
      window.clearTimeout(okTimer.current)
    }
  }, [])

  async function refresh() {
    setBusy(true)
    try {
      await load()
      setOk('Data diperbarui.')
      okTimer.current = window.setTimeout(() => setOk(null), 5000)
    } catch (e: any) {
      setErr(String(e.message ?? e))
    } finally {
      setBusy(false)
    }
  }

  // Filter sisi klien agar responsif
  const shown = (movements ?? []).filter((m) => {
    if (filters.type && m.type !== filters.type) return false
    const day = m.moved_at?.slice(0, 10)
    if (filters.from && day && day < filters.from) return false
    if (filters.to && day && day > filters.to) return false
    return true
  })

  const hasFilter = Boolean(filters.type || filters.from || filters.to)

  return (
    <>
      <PageHeader title="Riwayat transaksi" subtitle="Lihat semua rekam stok masuk, keluar, dan koreksi." />

      {ok && <SuccessBanner msg={ok} />}
      <ErrorBanner msg={err} />

      <section className="card p-gutter-md flex flex-col gap-gutter-md">
        <form className="flex flex-col gap-gutter-sm" onSubmit={(e) => e.preventDefault()}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
            <Field label="Tipe">
              <select
                className="input"
                value={filters.type || ''}
                onChange={(e) => setFilters((prev) => ({ ...prev, type: e.target.value as Filters['type'] }))}
              >
                <option value="">— Semua tipe —</option>
                {Object.keys(TYPE_META).map((t) => (
                  <option key={t} value={t}>{TYPE_META[t].label}</option>
                ))}
              </select>
            </Field>
            <Field label="Dari tanggal">
              <input
                className="input"
                type="date"
                value={filters.from || ''}
                onChange={(e) => setFilters((prev) => ({ ...prev, from: e.target.value || undefined }))}
              />
            </Field>
            <Field label="Sampai tanggal">
              <input
                className="input"
                type="date"
                value={filters.to || ''}
                onChange={(e) => setFilters((prev) => ({ ...prev, to: e.target.value || undefined }))}
              />
            </Field>
          </div>

          <div className="flex gap-gutter-sm">
            <button type="button" className="btn-secondary" onClick={refresh} disabled={busy}>
              <span className="material-symbols-outlined text-title-lg" aria-hidden>autorenew</span>
              <span>{busy ? 'Memuat…' : 'Muat ulang'}</span>
            </button>
            {hasFilter && (
              <button type="button" className="btn-secondary" onClick={() => setFilters({})}>
                <span className="material-symbols-outlined text-title-lg" aria-hidden>refresh</span>
                <span>Reset filter</span>
              </button>
            )}
          </div>
        </form>

        {movements ? (
          shown.length === 0 ? (
            <EmptyState
              title={hasFilter ? 'Tidak ada transaksi cocok' : 'Belum ada transaksi'}
              body={
                hasFilter
                  ? 'Coba ubah filter tipe atau rentang tanggal.'
                  : 'Transaksi masuk, keluar, dan koreksi akan muncul di sini.'
              }
            />
          ) : (
            <ul className="divide-y divide-light-outline-variant max-h-[60vh] overflow-y-auto -mx-gutter-md">
              {shown.map((m) => {
                const meta = TYPE_META[m.type]
                const mk = m.type === 'keluar' ? '−' : m.type === 'masuk' ? '+' : m.quantity >= 0 ? '+' : '−'
                const qtyCls = m.type === 'masuk' ? 'text-status-safe' : 'text-light-on-surface'
                return (
                  <li key={m.id} className="px-gutter-md py-gutter-sm flex items-center gap-gutter-sm hover:bg-light-surface-container-low transition-colors duration-state-change">
                    <span className={`material-symbols-outlined ${meta.cls}`} aria-hidden>{meta.icon}</span>
                    <div className="min-w-0 flex-1">
                      <p className="font-title text-title-md text-light-on-surface truncate">
                        {m.products?.name ?? 'Barang tak dikenal'}
                      </p>
                      <p className="font-body text-body-md text-light-on-surface-variant truncate">
                        {meta.label}
                        {m.type === 'masuk' && m.supplier ? ` • ${m.supplier}` : ''}
                        {m.type === 'keluar' && m.destination ? ` • ${m.destination}` : ''}
                        {m.products?.shelf_location ? ` • Rak ${m.products.shelf_location}` : ''}
                        {m.reason ? ` — ${m.reason}` : ''} • {formatDateTime(m.moved_at ?? m.created_at)}
                      </p>
                    </div>
                    <span className={`font-headline text-title-lg tabular-nums shrink-0 ${qtyCls}`}>
                      {mk}{formatNum(Math.abs(m.quantity))} {m.products?.base_unit ?? ''}
                    </span>
                  </li>
                )
              })}
            </ul>
          )
        ) : (
          <p className="font-body text-body-md text-light-on-surface-variant">Memuat riwayat…</p>
        )}
      </section>
    </>
  )
}
