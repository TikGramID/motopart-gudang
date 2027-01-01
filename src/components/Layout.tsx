import { NavLink, Outlet } from 'react-router-dom'

const NAV = [
  { to: '/', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/barang', label: 'Barang', icon: 'inventory_2' },
  { to: '/masuk', label: 'Masuk', icon: 'move_to_inbox' },
  { to: '/keluar', label: 'Keluar', icon: 'outbox' },
  { to: '/riwayat', label: 'Riwayat', icon: 'history' },
  { to: '/import', label: 'Import', icon: 'upload_file' },
]

function navCls(isActive: boolean) {
  const base =
    'flex items-center gap-gutter-sm min-h-touch-min px-gutter-md rounded font-label text-label-lg transition-colors duration-state-change'
  if (isActive) {
    return `${base} bg-light-surface-variant text-light-primary`
  }
  return `${base} text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface`
}

export default function Layout() {
  return (
    <div className="min-h-screen flex">
      {/* Sidebar desktop */}
      <aside className="hidden lg:flex w-60 shrink-0 sticky top-0 h-screen bg-light-surface-container-lowest border-r border-light-outline-variant flex-col justify-between p-gutter-md">
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs">
            <div className="w-9 h-9 rounded bg-light-primary text-light-on-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-title-lg" aria-hidden>two_wheeler</span>
            </div>
            <div>
              <p className="font-headline text-title-md text-light-on-surface">MotoPart</p>
              <p className="font-body text-label-md text-light-on-surface-variant">Gudang Sparepart</p>
            </div>
          </div>

          <nav aria-label="Menu utama" className="flex flex-col gap-gutter-xs">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => navCls(isActive)}>
                <span className="material-symbols-outlined text-title-lg" aria-hidden>{n.icon}</span>
                <span>{n.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="bg-light-surface-container-low rounded p-gutter-md">
          <p className="font-label text-label-md text-light-on-surface">Gudang Utama</p>
          <p className="font-body text-label-md text-light-on-surface-variant">Akses langsung tanpa login</p>
        </div>
      </aside>

      {/* Konten */}
      <main className="flex-1 min-w-0 p-gutter-md lg:p-gutter-xl pb-24 lg:pb-gutter-xl flex flex-col gap-gutter-lg">
        <Outlet />
      </main>

      {/* Bottom nav HP */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-light-surface-container-lowest border-t border-light-outline-variant grid grid-cols-5"
        aria-label="Menu bawah"
      >
        {NAV.slice(0, 5).map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            className={({ isActive }) =>
              [
                'flex flex-col items-center justify-center gap-gutter-xs min-h-[56px] font-label-md transition-colors',
                isActive ? 'text-light-primary' : 'text-light-on-surface-variant',
              ].join(' ')
            }
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden>{n.icon}</span>
            <span className="text-[11px]">{n.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
