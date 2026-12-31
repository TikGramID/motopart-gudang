import { NavLink, Outlet } from 'react-router-dom'

const NAV = [
  { to: '/', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/barang', label: 'Barang', icon: 'inventory_2' },
  { to: '/masuk', label: 'Masuk', icon: 'input' },
  { to: '/keluar', label: 'Keluar', icon: 'output' },
  { to: '/riwayat', label: 'Riwayat', icon: 'history' },
  { to: '/import', label: 'Import', icon: 'upload_file' },
]

function navCls(isActive: boolean) {
  return [
    'flex items-center gap-3 rounded px-3 min-h-touch-min font-label-lg transition-colors duration-100',
    isActive ? 'bg-surface-mid text-primary' : 'text-ink-soft hover:bg-surface-low hover:text-ink',
  ].join(' ')
}

export default function Layout() {
  return (
    <div className="min-h-screen flex">
      {/* Sidebar desktop */}
      <aside className="hidden lg:flex w-60 shrink-0 flex-col border-r border-line-soft bg-surface-lowest p-4 gap-1 sticky top-0 h-screen">
        <div className="flex items-center gap-2 px-3 py-4">
          <span className="material-symbols-outlined text-accent text-3xl" aria-hidden>two_wheeler</span>
          <div>
            <p className="font-title-lg text-ink leading-tight">MotoPart Gudang</p>
            <p className="font-label-md text-ink-soft">Gudang Utama</p>
          </div>
        </div>
        <nav className="flex flex-col gap-1 mt-2" aria-label="Menu utama">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => navCls(isActive)}>
              <span className="material-symbols-outlined" aria-hidden>{n.icon}</span>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <p className="mt-auto px-3 pb-2 font-label-md text-ink-soft">Akses langsung tanpa login</p>
      </aside>

      {/* Konten */}
      <main className="flex-1 min-w-0 p-gutter-md lg:p-gutter-xl pb-24 lg:pb-gutter-xl flex flex-col gap-gutter-lg max-w-7xl mx-auto w-full">
        <Outlet />
      </main>

      {/* Bottom nav HP */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-surface-lowest border-t border-line-soft grid grid-cols-5"
        aria-label="Menu bawah"
      >
        {NAV.slice(0, 5).map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            className={({ isActive }) =>
              [
                'flex flex-col items-center justify-center gap-0.5 py-2 min-h-[56px] font-label-md transition-colors',
                isActive ? 'text-primary' : 'text-ink-soft',
              ].join(' ')
            }
          >
            <span className="material-symbols-outlined" aria-hidden>{n.icon}</span>
            {n.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
