import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname);

const buildBinariesEntry = path.join(ROOT, 'cheezmil-log-cli', 'scripts', 'build-binaries.mjs');

const child = spawn(process.execPath, [buildBinariesEntry, '--target=linux-x64'], {
  stdio: 'inherit',
  shell: false,
  cwd: ROOT,
});

child.on('close', (code) => process.exit(code ?? 1));
child.on('error', (err) => {
  console.error('Failed to start linux build process:', err);
  process.exit(1);
});

