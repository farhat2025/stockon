import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

// https://vitejs.dev/config/
export default defineConfig(({ command, mode, ssrBuild }) => {
  const isProduction = mode === 'production'
  const baseConfig = {
    plugins: [react()],
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src'),
        '@components': resolve(__dirname, 'src/components'),
        '@pages': resolve(__dirname, 'src/pages'),
        '@hooks': resolve(__dirname, 'src/hooks'),
        '@utils': resolve(__dirname, 'src/utils'),
        '@lib': resolve(__dirname, 'src/lib'),
        '@assets': resolve(__dirname, 'src/assets'),
      },
    },
    build: {
      outDir: 'dist',
      assetsDir: 'assets',
      sourcemap: !isProduction,
      minify: isProduction ? 'esbuild' : false,
      cssMinify: isProduction,
      rollupOptions: {
        output: {
          manualChunks: isProduction ? {
            vendor: ['react', 'react-dom'],
            ui: ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu', '@radix-ui/react-tabs'],
            charts: ['recharts', 'chart.js', 'react-chartjs-2'],
            utils: ['lodash', 'dayjs', 'uuid']
          } : undefined,
          chunkFileNames: 'assets/[name]-[hash].js',
          entryFileNames: 'assets/[name]-[hash].js',
          assetFileNames: 'assets/[name]-[hash].[ext]'
        }
      },
      chunkSizeWarningLimit: 1000,
      assetsInlineLimit: 4096
    },
    server: {
      port: 3000,
      host: true,
      strictPort: false,
      hmr: {
        overlay: true,
        port: 24678
      },
      proxy: {
        '/api': {
          target: process.env.VITE_API_URL || 'http://localhost:8000',
          changeOrigin: true,
          secure: false
        },
        '/auth': {
          target: process.env.VITE_API_URL || 'http://localhost:8000',
          changeOrigin: true,
          secure: false
        }
      }
    },
    preview: {
      port: 4173,
      host: true
    },
    define: {
      __DEV__: !isProduction,
      __PROD__: isProduction,
      __APP_VERSION__: JSON.stringify(process.env.npm_package_version),
      __BUILD_TIME__: JSON.stringify(new Date().toISOString())
    }
  }

  // Environment-specific configurations
  if (process.env.ENVIRONMENT === 'staging') {
    baseConfig.server.proxy = {
      ...baseConfig.server.proxy,
      '/api': {
        target: 'https://staging-api.yourapp.com',
        changeOrigin: true,
        secure: true
      }
    }
    baseConfig.build = {
      ...baseConfig.build,
      sourcemap: true,
      minify: 'esbuild'
    }
  }

  if (process.env.ENVIRONMENT === 'production') {
    baseConfig.build = {
      ...baseConfig.build,
      sourcemap: false,
      minify: 'esbuild',
      cssMinify: true
    }
    baseConfig.server = undefined // No dev server in production
  }

  return baseConfig
})