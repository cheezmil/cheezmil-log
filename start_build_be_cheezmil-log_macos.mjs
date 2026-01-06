import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname);

const buildBinariesEntry = path.join(ROOT, 'cheezmil-log-cli', 'scripts', 'build-binaries.mjs');

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log(`
Usage:
  node start_build_be_cheezmil-log_macos.mjs [options]

Options:
  --x64       Build darwin-x64 only
  --arm64     Build darwin-arm64 only
  --help, -h  Show help

Notes:
  - It builds platform binaries into cheezmil-log-cli/platforms/*/bin/
  - It requires frontend dist to exist (run node start_build_fe_cheezmil-log.mjs first).
`);
  process.exit(0);
}
const wantsX64 = args.includes('--x64');
const wantsArm64 = args.includes('--arm64');

const targets = [];
if (!wantsX64 && !wantsArm64) {
  targets.push('darwin-x64', 'darwin-arm64');
} else {
  if (wantsX64) targets.push('darwin-x64');
  if (wantsArm64) targets.push('darwin-arm64');
}

let exitCode = 0;
for (const t of targets) {
  const result = spawn(process.execPath, [buildBinariesEntry, `--target=${t}`], {
    stdio: 'inherit',
    shell: false,
    cwd: ROOT,
  });
  // Forward exit codes sequentially.
  // eslint-disable-next-line no-await-in-loop
  await new Promise((resolve) => {
    result.on('close', (code) => {
      if ((code ?? 0) !== 0) exitCode = code ?? 1;
      resolve();
    });
    result.on('error', (err) => {
      console.error('Failed to start macOS build process:', err);
      exitCode = 1;
      resolve();
    });
  });
  if (exitCode !== 0) break;
}

process.exit(exitCode);
