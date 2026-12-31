import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' supaya build bisa dipakai di GitHub Pages (path /repo/) maupun root domain.
export default defineConfig({
  plugins: [react()],
  base: './',
})
