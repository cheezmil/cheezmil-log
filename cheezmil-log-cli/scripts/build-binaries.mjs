import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT = path.resolve(__dirname, '..', '..');
const GO_PROJECT_DIR = path.join(ROOT, 'cheezmil-log-be');
const FE_DIR = path.join(ROOT, 'cheezmil-log-fe');

const PLATFORM_PACKAGES_DIR = path.join(ROOT, 'cheezmil-log-cli', 'platforms');

const targets = [
  {
    os: 'win32',
    goos: 'windows',
    arch: 'x64',
    goarch: 'amd64',
    pkg: '@cheezmil/cheezmil-log-be-win32-x64',
    exe: 'cheezmil-log-be.exe',
  },
  {
    os: 'linux',
    goos: 'linux',
    arch: 'x64',
    goarch: 'amd64',
    pkg: '@cheezmil/cheezmil-log-be-linux-x64',
    exe: 'cheezmil-log-be',
  },
  {
    os: 'darwin',
    goos: 'darwin',
    arch: 'x64',
    goarch: 'amd64',
    pkg: '@cheezmil/cheezmil-log-be-darwin-x64',
    exe: 'cheezmil-log-be',
  },
  {
    os: 'darwin',
    goos: 'darwin',
    arch: 'arm64',
    goarch: 'arm64',
    pkg: '@cheezmil/cheezmil-log-be-darwin-arm64',
    exe: 'cheezmil-log-be',
  },
];

function parseArgs() {
  const args = process.argv.slice(2);
  const all = args.includes('--all');
  const targetArg = args.find((a) => a.startsWith('--target='));
  const target = targetArg ? targetArg.slice('--target='.length) : null;
  return { all, target };
}

function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true });
}

function syncFrontendDistToApiBin() {
  const src = path.join(FE_DIR, 'dist');
  const dst = path.join(GO_PROJECT_DIR, 'bin', 'dist');

  if (!fs.existsSync(src)) {
    throw new Error(`Frontend dist not found: ${src} (run node start_build_fe_cheezmil-log.mjs first)`);
  }

  // Do not delete folders: rename old dist to a backup to avoid embedding stale assets.
  if (fs.existsSync(dst)) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backup = `${dst}__backup__${timestamp}`;
    fs.renameSync(dst, backup);
  }

  fs.cpSync(src, dst, { recursive: true, force: true });
}

function runGoBuild(goos, goarch, outFile) {
  const env = { ...process.env, GOOS: goos, GOARCH: goarch };
  const ldflags = "-s -w";
  const result = spawnSync('go', ['build', '-trimpath', '-ldflags', ldflags, '-o', outFile, './bin'], {
    cwd: GO_PROJECT_DIR,
    env,
    stdio: 'inherit',
    shell: false,
  });
  if ((result.status ?? 0) !== 0) process.exit(result.status ?? 1);
}

function formatTarget(t) {
  return `${t.os}-${t.arch}`;
}

function selectTargets() {
  const { all, target } = parseArgs();
  if (all) return targets;

  if (target) {
    const match = targets.find((t) => formatTarget(t) === target);
    if (!match) {
      console.error(`Unknown target: ${target}`);
      console.error(`Known targets: ${targets.map(formatTarget).join(', ')}`);
      process.exit(1);
    }
    return [match];
  }

  const current = targets.find((t) => t.os === process.platform && t.arch === process.arch);
  if (!current) {
    console.error(`Unsupported build host: ${process.platform} ${process.arch}`);
    console.error(`Use --target=<os-arch> or --all. Known: ${targets.map(formatTarget).join(', ')}`);
    process.exit(1);
  }
  return [current];
}

for (const t of selectTargets()) {
  const pkgDirName = t.pkg.split('/')[1];
  const pkgDir = path.join(PLATFORM_PACKAGES_DIR, pkgDirName);
  const binDir = path.join(pkgDir, 'bin');
  ensureDir(binDir);

  console.log('Syncing frontend dist -> cheezmil-log-be/bin/dist ...');
  syncFrontendDistToApiBin();

  const outFile = path.join(binDir, t.exe);
  console.log(`\nBuilding ${t.os}-${t.arch} -> ${outFile}\n`);
  runGoBuild(t.goos, t.goarch, outFile);
}
