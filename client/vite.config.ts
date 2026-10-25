import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({ plugins: [react(), tailwindcss()], server: { proxy: { '/api': process.env.API_PROXY_TARGET || 'http://127.0.0.1:4000' } }, preview: { proxy: { '/api': process.env.API_PROXY_TARGET || 'http://127.0.0.1:4000' } }, build: { outDir: 'dist', rollupOptions:{output:{manualChunks:{charts:['recharts'],markdown:['react-markdown','remark-gfm','remark-math','rehype-katex','katex']}}} } });
