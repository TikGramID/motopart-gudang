import { ReactNode } from 'react'
import { stockStatus, STATUS_LABEL } from '../lib/types'
import type { Product } from '../lib/types'

export function StatusBadge({ p }: { p: Pick<Product, 'stock_base' | 'min_stock'> }) {
  const s = stockStatus(p)
  const cls =
    s === 'safe'
      ? 'bg-safe-bg text-safe-on'
      : s === 'low'
        ? 'bg-lowstock-bg text-lowstock-on'
        : 'bg-empty-bg text-empty-on'
  const dot = s === 'safe' ? 'bg-safe' : s === 'low' ? 'bg-lowstock' : 'bg-empty'
  return (
    <span role="status" className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-label-md ${cls}`}>
      <span className={`w-2 h-2 rounded-full ${dot}`} aria-hidden />
      {STATUS_LABEL[s]}
    </span>
  )
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-gutter-md">
      <div>
        <h1 className="text-headline-lg font-bold text-ink">{title}</h1>
        {subtitle && <p className="text-body-md text-ink-soft">{subtitle}</p>}
      </div>
      {action}
    </header>
  )
}

export function ErrorBanner({ msg }: { msg: string | null }) {
  if (!msg) return null
  return (
    <div role="alert" className="rounded bg-error-container text-error-on-container p-3 text-body-md flex items-start gap-2">
      <span className="material-symbols-outlined text-title-lg" aria-hidden>error</span>
      <span className="whitespace-pre-wrap">{msg}</span>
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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/40 p-0 sm:p-gutter-md"
      onClick={onClose}
    >
      <div
        className={`w-full ${wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'} bg-surface-lowest border border-line-soft rounded-md max-h-[92vh] overflow-y-auto rounded-b-none sm:rounded-b-md p-gutter-lg flex flex-col gap-gutter-md`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-title-lg font-semibold text-ink">{title}</h2>
          <button onClick={onClose} className="min-h-touch-min min-w-touch-min rounded hover:bg-surface-low" aria-label="Tutup">
            <span className="material-symbols-outlined" aria-hidden>close</span>
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Field({ label, children, required }: { label: string; children: ReactNode; required?: boolean }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-label-md font-semibold text-ink">
        {label}
        {required && <span className="text-error"> *</span>}
      </span>
      {children}
    </label>
  )
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="bg-surface-lowest border border-line-soft rounded-md p-gutter-xl text-center flex flex-col items-center gap-2">
      <span className="material-symbols-outlined text-5xl text-ink-soft" aria-hidden>search_off</span>
      <h2 className="text-title-lg font-semibold text-ink">{title}</h2>
      <p className="text-body-md text-ink-soft max-w-md">{body}</p>
    </div>
  )
}
