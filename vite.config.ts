import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative asset paths work for both GitHub project pages and local previews.
  base: './',
  plugins: [react()],
})
