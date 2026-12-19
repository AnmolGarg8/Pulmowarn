import { defineConfig } from 'vite';
import { resolve } from 'path';
import { copyFileSync, mkdirSync, existsSync } from 'fs';

function videoRoutePlugin() {
  return {
    name: 'pulmowarn-video-route',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url === '/video' || req.url === '/video/' || req.url?.startsWith('/video?')) {
          const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
          req.url = `/src/video/index.html${qs}`;
        }
        next();
      });
    },
    closeBundle() {
      const srcHtml = resolve('dist/src/video/index.html');
      const outDir = resolve('dist/video');
      if (existsSync(srcHtml)) {
        mkdirSync(outDir, { recursive: true });
        copyFileSync(srcHtml, resolve(outDir, 'index.html'));
      }
    }
  };
}

export default defineConfig({
  plugins: [videoRoutePlugin()],
  build: {
    target: 'esnext',
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        video: resolve(__dirname, 'src/video/index.html'),
      },
    },
  },
});
