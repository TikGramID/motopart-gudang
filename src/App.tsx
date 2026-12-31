import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { isConfigured } from './lib/supabase'
import SetupScreen from './pages/SetupScreen'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Barang from './pages/Barang'
import Masuk from './pages/Masuk'
import Keluar from './pages/Keluar'
import Riwayat from './pages/Riwayat'
import Import from './pages/Import'

export default function App() {
  if (!isConfigured) return <SetupScreen />
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/barang" element={<Barang />} />
          <Route path="/masuk" element={<Masuk />} />
          <Route path="/keluar" element={<Keluar />} />
          <Route path="/riwayat" element={<Riwayat />} />
          <Route path="/import" element={<Import />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
