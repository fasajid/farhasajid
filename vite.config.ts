import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// the site, the Ascend case study, and a page per project
export default defineConfig({ plugins: [react()], base: './', build: { rollupOptions: { input: ['index.html', 'ascend.html', 'loreal.html', 'intel-check-in.html', 'charity-water.html'] } } })
