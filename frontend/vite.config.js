
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Configuracion para GitHub Pages
export default defineConfig({
    plugins: [react()],
    base: '/PinkArchivo/',
})
