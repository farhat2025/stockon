import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          utils: ['lodash', 'dayjs', 'uuid']
        }
      }
    }
  },
  server: {
    proxy: {
      '/api': {
        target: process.env.VITE_STAGING_API_URL || 'https://staging-api.yourapp.com',
        changeOrigin: true,
        secure: true
      }
    }
  },
  define: {
    __DEV__: false,
    __PROD__: false,
    __ENV__: JSON.stringify('staging')
  }
})