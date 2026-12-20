/*
 * デスクトップ版のビルド設定：npm run build:desktop
 * JS・CSS・フォントをすべて1つのHTMLに埋め込み、desktop/dist/プライスボード.html を作る
 */
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

const root = fileURLToPath(new URL('..', import.meta.url));

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  base: './',
  plugins: [react(), viteSingleFile()],
  resolve: { alias: { '@': root } },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsInlineLimit: Number.MAX_SAFE_INTEGER, // フォントも含めて全部埋め込む
    chunkSizeWarningLimit: 100_000,
    rollupOptions: {
      onwarn(warning, warn) {
        // サイト版の 'use client' 指示はここでは不要なだけなので警告を出さない
        if (warning.code === 'MODULE_LEVEL_DIRECTIVE') return;
        warn(warning);
      },
    },
  },
});
