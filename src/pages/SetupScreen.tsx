export default function SetupScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center p-gutter-md bg-light-surface">
      <div className="card max-w-xl w-full p-gutter-xl flex flex-col gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <div className="w-9 h-9 rounded bg-light-primary text-light-on-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-title-lg" aria-hidden>two_wheeler</span>
          </div>
          <h1 className="font-headline text-headline-md text-light-on-surface">MotoPart Gudang</h1>
        </div>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Aplikasi ini butuh koneksi ke project <strong className="text-light-on-surface">Supabase</strong> kamu. Ikuti langkah berikut:
        </p>
        <ol className="list-decimal pl-5 font-body text-body-md text-light-on-surface flex flex-col gap-gutter-sm">
          <li>Buka <a className="text-light-tertiary underline" href="https://supabase.com/dashboard" target="_blank" rel="noreferrer">supabase.com/dashboard</a> → New project.</li>
          <li>Buka <strong>SQL Editor</strong>, tempel isi file <code className="font-mono text-mono-sm">supabase/schema.sql</code>, lalu Run.</li>
          <li>Tempel isi file <code className="font-mono text-mono-sm">supabase/seed.sql</code> (opsional, untuk data contoh), lalu Run.</li>
          <li>Buka <strong>Project Settings → API</strong>, salin <em>Project URL</em> dan <em>anon public key</em>.</li>
          <li>Salin <code className="font-mono text-mono-sm">.env.example</code> menjadi <code className="font-mono text-mono-sm">.env</code>, isi keduanya, lalu jalankan ulang <code className="font-mono text-mono-sm">pnpm run dev</code>.</li>
        </ol>
        <p className="font-label text-label-md text-light-on-surface-variant bg-light-surface-container-low rounded p-gutter-md">
          Untuk deploy: jalankan <code className="font-mono text-mono-sm">pnpm run build</code> dengan <code className="font-mono text-mono-sm">.env</code> terisi,
          lalu unggah isi folder <code className="font-mono text-mono-sm">dist/</code> ke branch <code className="font-mono text-mono-sm">gh-pages</code>.
        </p>
      </div>
    </div>
  )
}
