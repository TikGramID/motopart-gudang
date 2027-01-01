import { useEffect, useRef, useState } from 'react'
import { importProducts } from '../lib/api'
import { PageHeader, ErrorBanner, SuccessBanner } from '../components/ui'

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
      <PageHeader
        title="Import Data Barang"
        subtitle="Unggah file CSV atau XLSX untuk menambah banyak barang sekaligus."
      />

      <ErrorBanner msg={err} />
      {ok && <SuccessBanner msg={ok} />}

      <section className="card p-gutter-md flex flex-col gap-gutter-md">
        <div className="flex flex-wrap gap-gutter-sm items-center">
          <label className="btn-secondary cursor-pointer">
            <span className="material-symbols-outlined text-title-lg" aria-hidden>upload_file</span>
            <span>Upload file CSV / XLSX</span>
            <input type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          </label>
          {file && (
            <button type="button" className="btn-secondary" onClick={() => { setFile(null); setPreviewRows([]) }}>
              Batal
            </button>
          )}
          {file && previewRows.length > 0 && (
            <button type="button" className="btn-primary" onClick={handleImport} disabled={busy}>
              {busy ? 'Mengimpor…' : 'Impor data'}
            </button>
          )}
        </div>

        {file && !previewRows.length && (
          <p className="font-body text-body-md text-light-on-surface-variant">Memproses…</p>
        )}

        {previewRows.length > 0 && (
          <div className="overflow-x-auto max-h-[60vh]">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant sticky top-0">
                <tr>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-md text-light-on-surface-variant">SKU</th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-md text-light-on-surface-variant">Nama</th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-md text-light-on-surface-variant">Merek</th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-md text-light-on-surface-variant">Kategori</th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-md text-light-on-surface-variant">Satuan</th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-md text-light-on-surface-variant">Harga beli</th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-md text-light-on-surface-variant">Harga eceran</th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-md text-light-on-surface-variant">Stok minimum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {previewRows.map((r, i) => (
                  <tr key={i} className="hover:bg-light-surface-container-low transition-colors duration-state-change">
                    <td className="py-gutter-md px-gutter-md font-mono text-mono-sm text-light-on-surface">{r.sku || ''}</td>
                    <td className="py-gutter-md px-gutter-md font-body text-body-md text-light-on-surface">{r.name || ''}</td>
                    <td className="py-gutter-md px-gutter-md font-body text-body-md text-light-on-surface">{r.brand || ''}</td>
                    <td className="py-gutter-md px-gutter-md font-body text-body-md text-light-on-surface">{r.category || ''}</td>
                    <td className="py-gutter-md px-gutter-md font-body text-body-md text-light-on-surface">{r.base_unit || ''}{r.pack_size ? ` × ${r.pack_size}` : ''}</td>
                    <td className="py-gutter-md px-gutter-md font-body text-body-md text-light-on-surface tabular-nums text-right">{Number(r.purchase_price ?? 0).toLocaleString('id-ID')}</td>
                    <td className="py-gutter-md px-gutter-md font-body text-body-md text-light-on-surface tabular-nums text-right">{Number(r.retail_price ?? 0).toLocaleString('id-ID')}</td>
                    <td className="py-gutter-md px-gutter-md font-body text-body-md text-light-on-surface tabular-nums text-right">{Number(r.min_stock ?? 0).toLocaleString('id-ID')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {file && imported && (
          <div role="status" className="bg-status-safe-bg text-on-status-safe-bg border border-status-safe rounded-md p-gutter-md flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-title-lg" aria-hidden>check_circle</span>
            <span className="font-label text-label-lg">{imported.ok} baris diterima</span>
          </div>
        )}
      </section>
    </>
  )
}
