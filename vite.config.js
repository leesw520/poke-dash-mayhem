import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';

const types = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.json': 'application/json' };

/**
 * 테스트 모드 전용: /__local-assets/<경로> 요청을 로컬 이미지 폴더에서 먼저 찾고,
 * 없으면 public/assets/ 에서 찾는다. 로컬 폴더 위치는 .env.local 의 LOCAL_ASSET_DIR (기본 local-assets).
 */
function localAssets(localDir) {
 const roots = [localDir, path.resolve('public/assets')];
 return {
  name: 'local-assets',
  apply: 'serve',
  configureServer(server) {
   server.middlewares.use('/__local-assets', (req, res) => {
    const relative = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '');
    for (const root of roots) {
     const file = path.resolve(root, relative);
     if (!file.startsWith(root + path.sep)) continue;
     if (fs.existsSync(file) && fs.statSync(file).isFile()) {
      res.setHeader('Content-Type', types[path.extname(file).toLowerCase()] ?? 'application/octet-stream');
      fs.createReadStream(file).pipe(res);
      return;
     }
    }
    res.statusCode = 404;
    res.end();
   });
  }
 };
}

export default defineConfig(({ mode }) => {
 const env = loadEnv(mode, process.cwd(), '');
 return {
  // GitHub Pages 는 https://<계정>.github.io/<저장소>/ 아래에서 열리므로 빌드할 때 워크플로가 PAGES_BASE 를 넘긴다.
  base: process.env.PAGES_BASE ?? '/',
  plugins: [localAssets(path.resolve(env.LOCAL_ASSET_DIR || 'local-assets'))]
 };
});
