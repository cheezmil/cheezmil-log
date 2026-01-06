import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');

async function ensureDir(dir) {
  await fs.promises.mkdir(dir, { recursive: true });
}

async function copyFileSafe(from, to) {
  await ensureDir(path.dirname(to));
  await fs.promises.copyFile(from, to);
}

async function copyDirSafe(from, to) {
  await ensureDir(to);
  // 禁止在脚本中删除目录：采用覆盖式同步（可能会留下旧文件，但避免删除行为）
  // pnpm 在 Windows 上常用 junction，cp 时需要 dereference 才能按目录复制
  await fs.promises.cp(from, to, { recursive: true, force: true, dereference: true });
}

async function main() {
  const nm = path.join(root, 'node_modules');

  await copyFileSafe(
    path.join(nm, '@cheezmil', 'cheezmil-log-browser', 'dist', 'iife', 'index.min.js'),
    path.join(root, 'public', 'cheezmil-log', 'index.min.js'),
  );

  await copyFileSafe(
    path.join(nm, '@cheezmil', 'cheezmil-log-plugin-rrweb', 'dist', 'iife', 'index.min.js'),
    path.join(root, 'public', 'plugin', 'rrweb', 'index.min.js'),
  );
  await copyFileSafe(
    path.join(nm, '@cheezmil', 'cheezmil-log-plugin-data-harbor', 'dist', 'iife', 'index.min.js'),
    path.join(root, 'public', 'plugin', 'data-harbor', 'index.min.js'),
  );
  await copyFileSafe(
    path.join(nm, '@cheezmil', 'cheezmil-log-plugin-ospy', 'dist', 'iife', 'index.min.js'),
    path.join(root, 'public', 'plugin', 'ospy', 'index.min.js'),
  );

  await copyFileSafe(
    path.join(nm, 'source-map', 'source-map.js'),
    path.join(root, 'public', 'source-map', 'source-map.min.js'),
  );
  await copyFileSafe(
    path.join(nm, 'source-map', 'lib', 'mappings.wasm'),
    path.join(root, 'public', 'source-map', 'mappings.wasm'),
  );

  await copyDirSafe(path.join(nm, 'shiki'), path.join(root, 'public', 'shiki'));

  console.log('public files prepared.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
