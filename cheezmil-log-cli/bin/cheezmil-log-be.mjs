#!/usr/bin/env node
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import process from 'node:process';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getExeName() {
  return process.platform === 'win32' ? 'cheezmil-log-be.exe' : 'cheezmil-log-be';
}

function getPackageNameForCurrentPlatform() {
  const platform = process.platform;
  const arch = process.arch;

  if (platform === 'win32' && arch === 'x64') return '@cheezmil/cheezmil-log-be-win32-x64';
  if (platform === 'linux' && arch === 'x64') return '@cheezmil/cheezmil-log-be-linux-x64';
  if (platform === 'darwin' && arch === 'x64') return '@cheezmil/cheezmil-log-be-darwin-x64';
  if (platform === 'darwin' && arch === 'arm64') return '@cheezmil/cheezmil-log-be-darwin-arm64';

  return null;
}

function resolveBinaryPathFromPackage(pkgName) {
  const pkgJsonPath = require.resolve(`${pkgName}/package.json`);
  const pkgDir = path.dirname(pkgJsonPath);
  return path.join(pkgDir, 'bin', getExeName());
}

function printHelp() {
  console.log(`
Usage:
  cheezmil-log-be [args...]

Options:
  --help, -h        Show help
  --print-bin       Print resolved backend binary path and exit

Env:
  CHEEZMIL_LOG_BE_BIN   Override backend binary path
`);
}

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  printHelp();
  process.exit(0);
}

let binPath = process.env.CHEEZMIL_LOG_BE_BIN;
if (!binPath) {
  const pkgName = getPackageNameForCurrentPlatform();
  if (!pkgName) {
    console.error(`Unsupported platform: ${process.platform} ${process.arch}`);
    console.error('You may set CHEEZMIL_LOG_BE_BIN to a custom binary path.');
    process.exit(1);
  }

  try {
    binPath = resolveBinaryPathFromPackage(pkgName);
  } catch (e) {
    console.error(`Platform binary package not installed: ${pkgName}`);
    console.error('Try reinstalling: npm i -g @cheezmil/cheezmil-log-be@latest');
    console.error('Or set CHEEZMIL_LOG_BE_BIN to a custom binary path.');
    process.exit(1);
  }
}

if (args.includes('--print-bin')) {
  process.stdout.write(`${binPath}\n`);
  process.exit(0);
}

const child = spawn(binPath, args, { stdio: 'inherit', shell: false });
child.on('exit', (code, signal) => {
  if (typeof code === 'number') process.exit(code);
  process.exit(signal ? 1 : 0);
});
child.on('error', (err) => {
  console.error('Failed to start backend binary:', err);
  process.exit(1);
});

