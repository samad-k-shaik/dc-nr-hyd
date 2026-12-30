// Why this file: it sets up Vite, the tool that runs and builds the UI.

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // The UI runs on port 5173 and the backend on 8080.
    // This sends every address that starts with /api to the backend.
    proxy: { '/api': 'http://localhost:8080' },
  },
})
