import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// 一份原始碼兩種產出：
//   npm run build         → dist/：路由分頁按需載入（code splitting），正式部署用
//   npm run build:single  → 單一 HTML 檔（所有 JS/CSS 內嵌），可直接雙擊開啟
export default defineConfig(({ mode }) => {
  if (mode === 'single') {
    return {
      base: './',
      plugins: [viteSingleFile({ removeViteModuleLoader: true })],
      build: { outDir: 'dist-single', emptyOutDir: true, copyPublicDir: false }
    };
  }
  return {
    base: './',
    build: {
      target: 'es2020',
      outDir: 'dist',
      emptyOutDir: true,
      cssCodeSplit: true,
      modulePreload: { polyfill: false },
      reportCompressedSize: true
    }
  };
});
