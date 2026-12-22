import { fileURLToPath } from 'node:url'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const API_TARGET = 'http://localhost:8787'

/** Chữ giao diện hiện ngay màn hình đầu; các phông trang trí và đậm nhạt khác để trình duyệt tự tải. */
const PRELOAD_FONT = /be-vietnam-pro-(latin|vietnamese)-(400|600|700)-normal-[\w-]+\.woff2$/

/** Tải phông song song với CSS thay vì đợi CSS đọc xong. Tên file có mã băm nên lấy từ bản build. */
function preloadFonts(): Plugin {
  return {
    name: 'dvs-preload-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler: (_html, { bundle }) =>
        Object.keys(bundle ?? {})
          .filter((file) => PRELOAD_FONT.test(file))
          .map((file) => ({
            tag: 'link',
            attrs: {
              rel: 'preload',
              as: 'font',
              type: 'font/woff2',
              href: `/${file}`,
              crossorigin: true,
            },
            injectTo: 'head',
          })),
    },
  }
}

export default defineConfig({
  plugins: [
    // Phải đứng trước plugin React để tách mã theo route.
    tanstackRouter({ target: 'react', autoCodeSplitting: true }),
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
    preloadFonts(),
  ],
  build: {
    rolldownOptions: {
      output: {
        // Thư viện nền ít đổi: tách riêng để trình duyệt giữ cache qua các lần phát hành và tải song song.
        codeSplitting: {
          groups: [
            {
              name: 'react',
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 2,
            },
            {
              name: 'vendor',
              test: /node_modules[\\/](zod|@tanstack[\\/](query-core|react-query|react-router|router-core|history|store))[\\/]/,
            },
          ],
        },
      },
    },
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': { target: API_TARGET },
    },
  },
})
