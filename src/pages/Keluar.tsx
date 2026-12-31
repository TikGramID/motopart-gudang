import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { fetchProducts, createMovements } from '../lib/api'
import { todayISO, formatNum } from '../lib/format'
import type { Product } from '../lib/types'
import { PageHeader, ErrorBanner, Field, Modal } from '../components/ui'

interface Line {
  product_id: string
  qty: string
}

export default function Keluar() {
  const [params] = useSearchParams()
  const preselect = params.get('produk')
  const [products, setProducts] = useState<Product[] | null>(null)
  const [date, setDate] = useState(todayISO())
  const [destination, setDestination] = useState('')
  const [note, setNote] = useState('')
  const [lines, setLines] = useState<Line[]>([{ product_id: preselect ?? '', qty: '' }])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [ok, setOk] = useState<string | null>(null)
  const [detail, setDetail] = useState<{ name: string; qty: number; unit: string; stock: number }[] | null>(null)
  const okTimer = useRef<number>()

  useEffect(() => {
    fetchProducts().then(setProducts).catch((e: any) => setErr(String(e.message ?? e)))
    return () => window.clearTimeout(okTimer.current)
  }, [])

  const active = useMemo(() => (products ?? []).filter((p) => p.is_active), [products])

  function setLine(i: number, patch: Partial<Line>) {
    setLines((prev) => prev.map((l, j) => (j === i ? { ...l, ...patch } : l)))
  }

  const validLines = lines.filter((l) => l.product_id && Number(l.qty) > 0)

  const overStock = validLines
    .map((l) => {
      const p = active.find((x) => x.id === l.product_id)
      return p && Number(l.qty) > p.stock_base ? { name: p.name, have: p.stock_base, want: Number(l.qty), unit: p.base_unit } : null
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
      await createMovements('keluar', { moved_at: date, destination: destination.trim() || null, note: note.trim() || null },
        validLines.map((l) => ({ product_id: l.product_id, quantity: Math.round(Number(l.qty)) })),
      )
      setDetail(validLines.map((l) => {
        const p = active.find((x) => x.id === l.product_id)
        return { name: p?.name ?? '', qty: Math.round(Number(l.qty)), unit: p?.base_unit ?? '', stock: (p?.stock_base ?? 0) - Math.round(Number(l.qty)) }
      }))
      setLines([{ product_id: '', qty: '' }])
      setNote('')
      setOk('Barang keluar berhasil dicatat.')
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
      <PageHeader title="Catat barang keluar" subtitle="Kurangi stok untuk penjualan, servis, atau pemakaian." />
      <ErrorBanner msg={err} />
      {ok && (
        <div role="status" className="rounded bg-safe-bg text-safe-on p-3 font-body-md flex items-center gap-2">
          <span className="material-symbols-outlined" aria-hidden>check_circle</span>{ok}
        </div>
      )}

      <section className="card p-gutter-md flex flex-col gap-gutter-md">
        <div className="grid sm:grid-cols-2 gap-gutter-md">
          <Field label="Tanggal" required>
            <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <Field label="Tujuan">
            <input className="input" placeholder="mis. Bengkel Maju Jaya" value={destination} onChange={(e) => setDestination(e.target.value)} />
          </Field>
        </div>

        <div className="flex flex-col gap-2">
          <span className="font-label-md text-ink">Daftar barang keluar</span>
          {lines.map((l, i) => {
            const p = active.find((x) => x.id === l.product_id)
            const qty = Number(l.qty) || 0
            const over = p && qty > p.stock_base
            return (
              <div key={i} className="grid grid-cols-[1fr_110px_44px] gap-2 items-center">
                <select className="input" value={l.product_id} onChange={(e) => setLine(i, { product_id: e.target.value })}>
                  <option value="">— Pilih barang —</option>
                  {active.map((x) => (
                    <option key={x.id} value={x.id} disabled={x.stock_base <= 0}>
                      {x.name} ({x.sku}) — stok {formatNum(x.stock_base)} {x.base_unit}
                    </option>
                  ))}
                </select>
                <input
                  className={`input tabular-nums ${over ? 'border-error focus:border-error focus:ring-error' : ''}`}
                  type="number" min="1" placeholder="Jumlah" value={l.qty}
                  onChange={(e) => setLine(i, { qty: e.target.value })}
                />
                <button
                  type="button"
                  className="min-h-touch-min min-w-touch-min rounded hover:bg-surface-low text-ink-soft disabled:opacity-40"
                  onClick={() => setLines((prev) => prev.filter((_, j) => j !== i))}
                  disabled={lines.length === 1}
                  aria-label="Hapus baris"
                >
                  <span className="material-symbols-outlined" aria-hidden>delete</span>
                </button>
                {over && (
                  <p className="col-span-3 font-label-md text-error">
                    Stok hanya {formatNum(p!.stock_base)} {p!.base_unit} — melebihi stok tersedia.
                  </p>
                )}
              </div>
            )
          })}
          <button type="button" className="btn-secondary self-start" onClick={() => setLines((prev) => [...prev, { product_id: '', qty: '' }])}>
            <span className="material-symbols-outlined" aria-hidden>add</span>Tambah baris
          </button>
        </div>

        <Field label="Catatan">
          <input className="input" value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>

        <button className="btn-primary self-start" onClick={submit} disabled={busy || overStock.length > 0}>
          {busy ? 'Menyimpan…' : 'Simpan barang keluar'}
        </button>
      </section>

      {detail && (
        <Modal title="Barang keluar tersimpan" onClose={() => setDetail(null)}>
          <ul className="flex flex-col gap-1 font-body-md text-ink">
            {detail.map((d, i) => (
              <li key={i} className="tabular-nums">• {d.name} — −{formatNum(d.qty)} {d.unit} (sisa {formatNum(d.stock)})</li>
            ))}
          </ul>
          <button className="btn-primary" onClick={() => setDetail(null)}>Tutup</button>
        </Modal>
      )}
    </>
  )
}
