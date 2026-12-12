import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// two pages: the site, and the Ascend case study
export default defineConfig({ plugins: [react()], base: './', build: { rollupOptions: { input: ['index.html', 'ascend.html'] } } })
