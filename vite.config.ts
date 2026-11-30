import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Configuración de Vite compatible con entorno local y GitHub Pages (/diccionario-nahuatl/)
export default defineConfig(({ command }) => ({
  plugins: [react(), tailwindcss()],
  base: command === 'build' ? '/diccionario-nahuatl/' : '/',
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
}))
