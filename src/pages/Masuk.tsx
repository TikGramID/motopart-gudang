import { useEffect, useMemo, useRef, useState } from 'react'
import { fetchProducts, createMovements } from '../lib/api'
import { todayISO, formatNum } from '../lib/format'
import type { Product } from '../lib/types'
import { PageHeader, ErrorBanner, Field, Modal, SuccessBanner } from '../components/ui'

interface Line {
  product_id: string
  qty: string
  price: string
}

export default function Masuk() {
  const [products, setProducts] = useState<Product[] | null>(null)
  const [date, setDate] = useState(todayISO())
  const [supplier, setSupplier] = useState('')
  const [note, setNote] = useState('')
  const [lines, setLines] = useState<Line[]>([{ product_id: '', qty: '', price: '' }])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [ok, setOk] = useState<string | null>(null)
  const [detail, setDetail] = useState<{ name: string; qty: number }[] | null>(null)
  const okTimer = useRef<number>()

  useEffect(() => {
    fetchProducts().then(setProducts).catch((e: any) => setErr(String(e.message ?? e)))
    return () => window.clearTimeout(okTimer.current)
  }, [])

  const active = useMemo(() => (products ?? []).filter((p) => p.is_active), [products])

  function setLine(i: number, patch: Partial<Line>) {
    setLines((prev) => prev.map((l, j) => (j === i ? { ...l, ...patch } : l)))
  }

  function onPick(i: number, id: string) {
    const p = active.find((x) => x.id === id)
    setLine(i, { product_id: id, price: p?.purchase_price?.toString() ?? '' })
  }

  const validLines = lines.filter((l) => l.product_id && Number(l.qty) > 0)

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
        'masuk',
        { moved_at: date, supplier: supplier.trim() || null, note: note.trim() || null },
        validLines.map((l) => ({
          product_id: l.product_id,
          quantity: Math.round(Number(l.qty)),
          unit_price: l.price.trim() === '' ? null : Number(l.price),
        })),
      )
      setDetail(
        validLines.map((l) => ({
          name: active.find((p) => p.id === l.product_id)?.name ?? '',
          qty: Math.round(Number(l.qty)),
        })),
      )
      setLines([{ product_id: '', qty: '', price: '' }])
      setNote('')
      setOk('Barang masuk berhasil disimpan. Stok bertambah otomatis.')
      okTimer.current = window.setTimeout(() => setOk(null), 5000)
    } catch (e: any) {
      setErr(String(e.message ?? e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Catat Barang Masuk"
        subtitle="Tambah stok dari supplier. Stok bertambah otomatis."
      />

      {ok && <SuccessBanner msg={ok} />}
      <ErrorBanner msg={err} />

      <section className="card p-gutter-md flex flex-col gap-gutter-md">
        <div className="grid sm:grid-cols-2 gap-gutter-md">
          <Field label="Tanggal" required>
            <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <Field label="Supplier">
            <input className="input" placeholder="mis. PT Maju Motor" value={supplier} onChange={(e) => setSupplier(e.target.value)} />
          </Field>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface">Daftar barang masuk</span>
          {lines.map((l, i) => (
            <div key={i} className="grid grid-cols-1 sm:grid-cols-[1fr_110px_130px_44px] gap-gutter-sm items-center">
              <select className="input" value={l.product_id} onChange={(e) => onPick(i, e.target.value)}>
                <option value="">— Pilih barang —</option>
                {active.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.sku})
                  </option>
                ))}
              </select>
              <input
                className="input tabular-nums"
                type="number"
                min="1"
                placeholder="Jumlah"
                value={l.qty}
                onChange={(e) => setLine(i, { qty: e.target.value })}
              />
              <input
                className="input tabular-nums"
                type="number"
                min="0"
                placeholder="Harga beli"
                value={l.price}
                onChange={(e) => setLine(i, { price: e.target.value })}
              />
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
          ))}
          <button
            type="button"
            className="btn-secondary self-start"
            onClick={() => setLines((prev) => [...prev, { product_id: '', qty: '', price: '' }])}
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden>add</span>
            Tambah baris
          </button>
        </div>

        <Field label="Catatan">
          <input className="input" value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>

        <button className="btn-primary self-start" onClick={submit} disabled={busy}>
          {busy ? 'Menyimpan…' : 'Simpan barang masuk'}
        </button>
      </section>

      {detail && (
        <Modal title="Barang masuk tersimpan" onClose={() => setDetail(null)}>
          <ul className="flex flex-col gap-gutter-xs font-body text-body-md text-light-on-surface">
            {detail.map((d, i) => (
              <li key={i} className="tabular-nums">
                • {d.name} — +{formatNum(d.qty)}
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
