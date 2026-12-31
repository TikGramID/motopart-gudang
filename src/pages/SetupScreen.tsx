export default function SetupScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center p-gutter-md">
      <div className="card max-w-xl w-full p-gutter-xl flex flex-col gap-gutter-md">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-accent text-4xl" aria-hidden>two_wheeler</span>
          <h1 className="font-headline-lg text-ink">MotoPart Gudang</h1>
        </div>
        <p className="font-body-md text-ink-soft">
          Aplikasi ini butuh koneksi ke project <strong>Supabase</strong> kamu. Ikuti langkah berikut:
        </p>
        <ol className="list-decimal pl-5 font-body-md text-ink flex flex-col gap-2">
          <li>Buka <a className="text-tertiary underline" href="https://supabase.com/dashboard" target="_blank" rel="noreferrer">supabase.com/dashboard</a> → New project.</li>
          <li>Buka <strong>SQL Editor</strong>, tempel isi file <code className="font-mono">supabase/schema.sql</code>, lalu Run.</li>
          <li>Tempel isi file <code className="font-mono">supabase/seed.sql</code> (opsional, untuk data contoh), lalu Run.</li>
          <li>Buka <strong>Project Settings → API</strong>, salin <em>Project URL</em> dan <em>anon public key</em>.</li>
          <li>Salin <code className="font-mono">.env.example</code> menjadi <code className="font-mono">.env</code>, isi keduanya, lalu jalankan ulang <code className="font-mono">npm run dev</code>.</li>
        </ol>
        <p className="font-label-md text-ink-soft bg-surface-low rounded p-3">
          Untuk deploy di GitHub Pages: isi <code className="font-mono">VITE_SUPABASE_URL</code> dan{' '}
          <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> di Settings → Secrets and variables → Actions repo ini.
        </p>
      </div>
    </div>
  )
}
