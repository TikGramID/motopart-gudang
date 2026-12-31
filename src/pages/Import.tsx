import { useEffect, useRef, useState } from 'react'
import { importProducts } from '../lib/api'
import { ErrorBanner } from '../components/ui'

// @ts-ignore - xlsx types not declared in @types
import * as XLSX from 'xlsx'

export default function ImportPage() {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [ok, setOk] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [previewRows, setPreviewRows] = useState<any[]>([])
  const [imported, setImported] = useState<{ ok: number; fail: number } | null>(null)
  const reader = useRef<FileReader | null>(null)

  useEffect(() => {
    if (!file) return
    readRows(file)
      .then(setPreviewRows)
      .catch((e) => setErr(String(e.message ?? e)))
  }, [file])

  async function handleImport() {
    setErr(null)
    setOk(null)
    setPreviewRows([])
    if (!file) {
      setErr('Pilih file CSV atau XLSX terlebih dahulu.')
      return
    }

    try {
      setBusy(true)
      const inputs = previewRows.map((r) => ({
        sku: r.sku || '',
        part_number: r.part_number || null,
        name: r.name || '',
        brand: r.brand || null,
        part_type: r.part_type as any || null,
        category: r.category || null,
        shelf_location: r.shelf_location || null,
        base_unit: r.base_unit || 'pcs',
        pack_size: r.pack_size || null,
        pack_unit: r.pack_unit || null,
        purchase_price: Number(r.purchase_price ?? 0),
        retail_price: Number(r.retail_price ?? 0),
        workshop_price: Number(r.workshop_price ?? 0),
        min_stock: Number(r.min_stock ?? 0),
        is_active: true,
      }))
      await importProducts(inputs, {})
      setImported({ ok: inputs.length, fail: 0 })
      setOk(`Import selesai — ${inputs.length} baris diterima.`)
    } catch (e: any) {
      const msg = String(e.message ?? e)
      if (msg.includes('duplicate') || msg.includes('unique')) setErr('Baris dengan SKU sudah ada di database. Ganti atau hapus duplikat.')
      else setErr(msg)
    } finally {
      setBusy(false)
    }
  }

  function readRows(file: File): Promise<any[]> {
    return new Promise((resolve, reject) => {
      const readerInst = new FileReader()
      readerInst.onload = (e) => {
        const data = new Uint8Array(e.target!.result as ArrayBuffer)
        const workbook = XLSX.read(data, { type: 'array' })
        const firstSheetName = workbook.SheetNames[0]
        const rows = XLSX.utils.sheet_to_json(workbook.Sheets[firstSheetName])
        resolve(rows as any[])
      }
      readerInst.onerror = () => reject(new Error('Gagal membaca file'))
      if (file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || file.type === '') {
        readerInst.readAsArrayBuffer(file)
      } else {
        readerInst.readAsText(file)
      }
    })
  }

  return (
    <>
      <section className="card p-gutter-md flex flex-col gap-gutter-md">
        <div className="flex gap-2 items-center">
          <label className="btn-secondary">
            <input type="file" accept=".csv,.xlsx,.xls" onChange={(e) => setFile(e.target.files?.[0] || null)} />
            Upload file CSV / XLSX
          </label>
          {file && (
            <button className="btn-danger" onClick={() => setFile(null)}>Batal</button>
          )}
          {file && previewRows.length > 0 && (
            <button className="btn-primary" onClick={handleImport} disabled={busy}>
              {busy ? 'Mengimpor…' : 'Impor data'}
            </button>
          )}
        </div>

        {file && !previewRows.length && (
          <div>
            <p className="font-body-md text-ink-soft">Memproses…</p>
          </div>
        )}

        {previewRows.length > 0 && (
          <div className="overflow-x-auto max-h-[60vh]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr>
                  <th className="th">SKU</th>
                  <th className="th">Nama</th>
                  <th className="th">Merek</th>
                  <th className="th">Kategori</th>
                  <th className="th">Satuan</th>
                  <th className="th">Harga beli</th>
                  <th className="th">Harga eceran</th>
                  <th className="th">Stok minimum</th>
                  <th className="th">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {previewRows.map((r, i) => (
                  <tr key={i}>
                    <td className="td font-mono text-ink">{r.sku || ''}</td>
                    <td className="td">{r.name || ''}</td>
                    <td className="td">{r.brand || ''}</td>
                    <td className="td">{r.category || ''}</td>
                    <td className="td">{r.base_unit || ''} × {r.pack_size || ''}</td>
                    <td className="td"><input type="number" min="0" value={Number(r.purchase_price ?? 0)} className="input tabular-nums" /></td>
                    <td className="td"><input type="number" min="0" value={Number(r.retail_price ?? 0)} className="input tabular-nums" /></td>
                    <td className="td"><input type="number" min="0" value={Number(r.min_stock ?? 0)} className="input tabular-nums" /></td>
                    <td className="td"><button className="btn-warning">Skip</button> <button className="btn-success">Terima</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {file && imported ? (
          <div role="status" className="rounded bg-safe-bg text-safe-on p-3 font-body-md flex items-center gap-2">
            <span className="material-symbols-outlined" aria-hidden>check_circle</span>{imported.ok} diterima
            {imported.fail > 0 && <span className="text-error">× {imported.fail} gagal</span>}
          </div>
        ) : null}
      </section>

      {err && <ErrorBanner msg={err} />}

      {ok && (
        <div role="status" className="rounded bg-safe-bg text-safe-on p-3 font-body-md flex items-center gap-2">
          <span className="material-symbols-outlined" aria-hidden>check_circle</span>{ok}
        </div>
      )}
    </>
  )
}
