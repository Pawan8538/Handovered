import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  // Allow large FBX file (45MB)
  server: {
    fs: {
      allow: ['..'],
    },
  },
  build: {
    assetsInlineLimit: 0,
  },
  assetsInclude: ['**/*.FBX', '**/*.fbx'],
})
