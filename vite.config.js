import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import legacy from '@vitejs/plugin-legacy';
import viteImagemin from 'vite-plugin-imagemin';
import { fileURLToPath, URL } from 'url';
import { optimizeCssModules } from 'vite-plugin-optimize-css-modules';


// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    legacy({ targets: ['defaults', 'not IE 11'] }),
    optimizeCssModules(),
    viteImagemin({
      gifsicle: { optimizationLevel: 7 },
      optipng: { optimizationLevel: 7 },
      mozjpeg: { quality: 20 },
      svgo: { plugins: [{ removeViewBox: false }] }
    }),
  ],
  server: {
    host: '0.0.0.0',
    port: 3000,
    open: true,
    proxy: {
      '/wtapi': 'https://skybix.in',
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  optimizeDeps: {
    include: ['lodash-es', 'some-other-dependency']
  },
  build: {
    cssCodeSplit: true, 
    minify: 'terser',
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            return id.toString().split('node_modules/')[1].split('/')[0].toString();
          }
        },
        entryFileNames: 'assets/js/[name].[hash].js',
        chunkFileNames: 'assets/js/[name].[hash].js',
        assetFileNames: 'assets/[ext]/[name].[hash].[ext]',
      }
    },
   
  },
  html: {
    minify: true,
  },
  assetsInclude: /\.(png|jpe?g|gif|svg|ico|webp|avif|woff2?|eot|ttf|otf)$/,
})
