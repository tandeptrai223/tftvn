import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './',
  experimental: {
    // Space chạy bundle dạng classic script (không type=module) nên không
    // dùng được import.meta.url; trả đường dẫn tương đối theo trang cho JS,
    // theo file CSS (nằm trong assets/) cho CSS.
    renderBuiltUrl(filename, { hostType }) {
      if (hostType === 'css') return filename.replace(/^assets\//, '')
      return filename
    },
  },
})
