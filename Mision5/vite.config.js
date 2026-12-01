import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// Tailwind v4 entra como plugin de Vite: no hay tailwind.config.js ni postcss.config.js.
// Toda la configuración (tokens, variantes, animaciones) vive en src/style.css.
export default defineConfig({
  plugins: [tailwindcss()],
})
