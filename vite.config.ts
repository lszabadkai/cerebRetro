import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          p2p: ['peerjs', 'yjs', 'y-webrtc'],
          utils: ['nanoid', 'qrcode.react', 'dompurify', 'file-saver']
        }
      }
    }
  },
  server: {
    host: true,
    port: 3000
  }
})