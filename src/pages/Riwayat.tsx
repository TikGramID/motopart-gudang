import { useEffect, useRef, useState } from 'react'
import { fetchMovements, requireSupabase } from '../lib/api'
import { formatDateTime, formatNum } from '../lib/format'
import type { StockMovement } from '../lib/types'
import { PageHeader, ErrorBanner, EmptyState, Field } from '../components/ui'

interface Filters {
  product_id?: string
  type?: 'masuk' | 'keluar' | 'koreksi' | ''
  from?: string
  to?: string
  limit?: number
}

const TYPE_META: Record<string, { label: string; icon: string; cls: string }> = {
  masuk: { label: 'Masuk', icon: 'input', cls: 'text-safe' },
  keluar: { label: 'Keluar', icon: 'output', cls: 'text-accent' },
  koreksi: { label: 'Koreksi', icon: 'edit_note', cls: 'text-tertiary' },
}

export default function Riwayat() {
  const [movements, setMovements] = useState<StockMovement[] | null>(null)
  const [filters, setFilters] = useState<Filters>({})
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [ok, setOk] = useState<string | null>(null)
  const [showDelete, setShowDelete] = useState<{ id: string; confirm: () => Promise<void> } | null>(null)
  const okTimer = useRef<number>()

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const result = await fetchMovements({ limit: 500 })
        if (alive) setMovements(result)
      } catch (e) {
        if (alive) setErr(String(e))
      }
    })()
    return () => { alive = false }
  }, [])

  async function refresh() {
    setBusy(true)
    try {
      const result = await fetchMovements({ limit: 500 })
      setMovements(result)
      setOk('Data diperbarui.')
      okTimer.current = window.setTimeout(() => setOk(null), 5000)
    } catch (e: any) {
      setErr(String(e.message ?? e))
    } finally {
      setBusy(false)
    }
  }

  function delConfirm(id: string) {
    setShowDelete({
      id,
      confirm: async () => {
        setBusy(true)
        try {
          const { error } = await requireSupabase()
            .from('stock_movements')
            .delete()
            .eq('id', id)
          if (error) throw error
          await refresh()
          setOk('Riwayat terhapus.')
          okTimer.current = window.setTimeout(() => setOk(null), 5000)
        } catch (e: any) {
          setErr(String(e.message ?? e))
        } finally {
          setBusy(false)
          setShowDelete(null)
        }
      },
    })
  }

  function cancelDelete() { setShowDelete(null) }

  return (
    <>
      <PageHeader title="Riwayat transaksi" subtitle="Lihat semua rekam stok masuk, keluar, dan koreksi." />
      <ErrorBanner msg={err} />

      <section className="card p-gutter-md flex flex-col gap-gutter-md">
        <form className="flex flex-col gap-2">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1">
              <Field label="Barang">
                <select
                  className="input"
                  value={filters.product_id || ''}
                  onChange={(e) => setFilters((prev) => ({ ...prev, product_id: e.target.value || undefined }))}
                >
                  <option value="">— Semua barang —</option>
                </select>
              </Field>
            </div>
            <div className="flex-1">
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
            </div>
            <div className="flex-1">
              <Field label="Dari tanggal">
                <input
                  className="input"
                  type="date"
                  value={filters.from || ''}
                  onChange={(e) => setFilters((prev) => ({ ...prev, from: e.target.value || undefined }))}
                />
              </Field>
            </div>
            <div className="flex-1">
              <Field label="Sampai tanggal">
                <input
                  className="input"
                  type="date"
                  value={filters.to || ''}
                  onChange={(e) => setFilters((prev) => ({ ...prev, to: e.target.value || undefined }))}
                />
              </Field>
            </div>
          </div>

          <div className="flex gap-2">
            <button type="button" className="btn-secondary flex-1" onClick={refresh}>
              <span className="material-symbols-outlined" aria-hidden>autorenew</span>Baru
            </button>
            {Object.keys(filters).some((k) => filters[k as keyof Filters]) && (
              <button type="button" className="btn-danger flex-1" onClick={() => setFilters({})}>
                <span className="material-symbols-outlined" aria-hidden>refresh</span>Reset
              </button>
            )}
          </div>
        </form>

        {showDelete && (
          <div role="alert" className="card p-gutter-md rounded bg-error-container text-error-on-container">
            <p className="font-body-md">Yakin ingin menghapus rekaman <strong>{showDelete.id}</strong>? Tindakan ini <span className="font-semibold text-error">TIDAK BISA DIKEMBALIKAN</span>.</p>
            <div className="flex gap-2 mt-3">
              <button className="btn-danger" onClick={cancelDelete}>Batal</button>
              <button className="btn-primary" onClick={showDelete.confirm}>Hapus</button>
            </div>
          </div>
        )}

        <div className="mt-3">
          {movements ? (
            <ul className="divide-y divide-line-soft max-h-[50vh] overflow-y-auto">
              {movements.map((m) => {
                const meta = TYPE_META[m.type]
                const t = meta ? meta.label : m.type
                const mk = m.type === 'keluar' ? '−' : m.type === 'masuk' ? '+' : '±'
                return (
                  <li key={m.id} className="px-3 py-2 flex items-start gap-3">
                    <span className={`material-symbols-outlined ${meta.cls}`} aria-hidden>{meta.icon}</span>
                    <div className="min-w-0 flex-1">
                      <p className="font-body-md text-ink truncate">
                        {m.products?.name ?? 'Barang tak dikenal'}
                        {m.type === 'masuk' && m.supplier ? ` • ${m.supplier}` : ''}
                        {m.type === 'keluar' && m.destination ? ` • ${m.destination}` : ''}
                      </p>
                      <p className="font-label-md text-ink-soft">
                        {t} {m.reason ? ` — ${m.reason}` : ''} • {formatDateTime(m.created_at)}
                      </p>
                    </div>
                    <span className="font-title-md text-ink tabular-nums shrink-0">
                      {mk}{formatNum(Math.abs(m.quantity))} {m.products?.base_unit ?? ''}
                    </span>
                  </li>
                )
              })}
              {movements.length === 0 && (
                <li className="p-3 font-body-md text-ink-soft text-center">Belum ada transaksi tercatat.</li>
              )}
            </ul>
          ) : (
            <EmptyState title="Memuat riwayat" body="Sedang memuat data transaksi..." />
          )}
        </div>
      </section>

      {ok && (
        <div role="status" className="rounded bg-safe-bg text-safe-on p-3 font-body-md flex items-center gap-2">
          <span className="material-symbols-outlined" aria-hidden>check_circle</span>{ok}
        </div>
      )}
    </>
  )
}
