import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT_DIR = path.resolve(__dirname);
const PROJECT_DIR = path.join(ROOT_DIR, 'cheezmil-log-be');

function run(cmd, args) {
  const child = spawn(cmd, args, {
    stdio: 'inherit',
    shell: false,
    cwd: PROJECT_DIR,
  });
  child.on('close', (code) => process.exit(code ?? 0));
  child.on('error', (err) => {
    console.error('Failed to start process:', err);
    process.exit(1);
  });
}

if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log(`
Usage:
  node start_install_be.mjs

Notes:
  - Go 项目不做任何删除行为
  - 仅执行 go mod download 以拉取依赖
`);
  process.exit(0);
}

run('go', ['mod', 'download']);
