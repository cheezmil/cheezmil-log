import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

function checkAndSetNodeVersion() {
  const requiredVersion = '20.19.5';
  const currentVersion = process.version;

  if (!currentVersion.startsWith(`v${requiredVersion}`)) {
    console.error(`Node.js version mismatch. Required: v${requiredVersion}, Current: ${currentVersion}`);
    console.error('Please install and use the required Node.js version.');
    process.exit(1);
  }
}

checkAndSetNodeVersion();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT_DIR = path.resolve(__dirname);
const PROJECT_DIR = path.join(ROOT_DIR, 'cheezmil-log-sdk');

function printHelp() {
  console.log(`
Usage:
  node start_build_sdk.mjs [options]

Options:
  --all           Build all workspace packages (pnpm -r run build)
  --help, -h      Display this help information

Examples:
  node start_build_sdk.mjs
  node start_build_sdk.mjs --all
`);
}

if (process.argv.includes('--help') || process.argv.includes('-h')) {
  printHelp();
  process.exit(0);
}

function runPnpmInstallThen(next) {
  console.log('Installing dependencies (pnpm)...');
  const child = spawn('pnpm', ['install'], {
    stdio: 'inherit',
    shell: true,
    cwd: PROJECT_DIR,
  });
  child.on('close', (code) => {
    if ((code ?? 0) !== 0) process.exit(code ?? 1);
    next();
  });
  child.on('error', (err) => {
    console.error('Failed to start installation process:', err);
    process.exit(1);
  });
}

function runBuild() {
  const buildAll = process.argv.includes('--all');

  if (buildAll) {
    console.log('Building all SDK workspace packages (pnpm -r run build)...');
    const child = spawn('pnpm', ['-r', 'run', 'build'], {
      stdio: 'inherit',
      shell: true,
      cwd: PROJECT_DIR,
    });
    child.on('close', (code) => process.exit(code ?? 0));
    child.on('error', (err) => {
      console.error('Failed to start build process:', err);
      process.exit(1);
    });
    return;
  }

  console.log("Building SDK packages (lerna scope '@cheezmil/cheezmil-log-*')...");
  const child = spawn('pnpm', ['exec', 'lerna', 'run', '--scope', '@cheezmil/cheezmil-log-*', 'build'], {
    stdio: 'inherit',
    shell: true,
    cwd: PROJECT_DIR,
  });
  child.on('close', (code) => process.exit(code ?? 0));
  child.on('error', (err) => {
    console.error('Failed to start build process:', err);
    process.exit(1);
  });
}

const nodeModulesPath = path.join(PROJECT_DIR, 'node_modules');
if (!fs.existsSync(nodeModulesPath)) {
  runPnpmInstallThen(runBuild);
} else {
  runBuild();
}
