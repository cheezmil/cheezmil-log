import { execSync, spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import { cpSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'fs';
import os from 'os';

function parseSimpleYml(raw) {
  const m = String(raw || '').match(/^\s*port\s*:\s*['"]?(\d+)['"]?\s*$/m);
  return { port: m?.[1] };
}

function stringifySimpleYml(cfg) {
  const port = String(cfg?.port || '1122').trim();
  return `# cheezmil-log config\nport: '${port}'\n`;
}

function checkAndSetNodeVersion() {
  const requiredVersion = '20.19.5';
  const currentVersion = process.version;
  if (process.platform === 'win32' && currentVersion !== `v${requiredVersion}`) {
    console.log(`当前 Node.js 版本: ${currentVersion}，推荐版本: v${requiredVersion}`);
    console.log('提示：请手动切换到推荐版本后再执行。');
  }
  return true;
}

checkAndSetNodeVersion();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname);

const API_DIR = path.join(ROOT, 'cheezmil-log-be');
const API_BIN_DIR = path.join(API_DIR, 'bin');
// 运行时产物统一放到后端目录内，避免污染仓库根目录
const RUNTIME_DIR = path.join(API_DIR, '.runtime');
const OUT_FILE =
  process.platform === 'win32'
    ? path.join(RUNTIME_DIR, 'cheezmil-log-be.exe')
    : path.join(RUNTIME_DIR, 'cheezmil-log-be');

const FE_DIR = path.join(ROOT, 'cheezmil-log-fe');
const PID_FILE = path.join(ROOT, 'start_cheezmil-log-be.pid');
const ROOT_VERSION_FILE = path.join(ROOT, 'VERSION');

if (!existsSync(RUNTIME_DIR)) mkdirSync(RUNTIME_DIR, { recursive: true });
if (!existsSync(API_BIN_DIR)) mkdirSync(API_BIN_DIR, { recursive: true });

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function safeExec(command, options = {}) {
  try {
    return execSync(command, { encoding: 'utf8', ...options });
  } catch (e) {
    const stdout = e?.stdout ? String(e.stdout) : '';
    const stderr = e?.stderr ? String(e.stderr) : '';
    return `${stdout}${stderr}`;
  }
}

function getUserConfigPaths() {
  const dir = path.join(os.homedir(), '.cheezmil-log');
  return {
    dir,
    configPath: path.join(dir, 'config.yml'),
  };
}

function ensureUserConfigFile() {
  const { dir, configPath } = getUserConfigPaths();
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

  if (!existsSync(configPath)) {
    let cfgFromLegacyJson = null;
    try {
      const legacyJsonPath = path.join(ROOT, 'config.json');
      if (existsSync(legacyJsonPath)) {
        cfgFromLegacyJson = JSON.parse(String(readFileSync(legacyJsonPath, 'utf8') || '{}'));
      }
    } catch {}

    const cfg = {
      port: String(cfgFromLegacyJson?.port || '1122'),
    };
    const tmpPath = `${configPath}.tmp`;
    writeFileSync(tmpPath, stringifySimpleYml(cfg));
    renameSync(tmpPath, configPath);
  }

  return configPath;
}

function readApiPort() {
  const configPath = ensureUserConfigFile();
  try {
    const raw = String(readFileSync(configPath, 'utf8') || '');
    const cfg = parseSimpleYml(raw);
    const port = String(cfg.port || '1122').trim();
    return port || '1122';
  } catch {
    return '1122';
  }
}

function readPidFile() {
  if (!existsSync(PID_FILE)) return null;
  const pidStr = String(readFileSync(PID_FILE, 'utf8') || '').trim();
  if (!pidStr) return null;
  const pid = Number(pidStr);
  if (!Number.isFinite(pid) || pid <= 0) return null;
  return pid;
}

function listListeningPidsOnPortWindows(port) {
  const out = safeExec(`netstat -ano | findstr :${port}`);
  const lines = String(out)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const pids = new Set();
  for (const line of lines) {
    const parts = line.split(/\s+/);
    if (parts.length < 5) continue;

    const proto = parts[0];
    if (proto.toUpperCase() !== 'TCP') continue;

    const localAddr = parts[1] || '';
    const state = (parts[3] || '').toUpperCase();
    const pidStr = parts[parts.length - 1] || '';

    if (!localAddr.includes(`:${port}`)) continue;
    if (state !== 'LISTENING') continue;
    if (!/^\d+$/.test(pidStr)) continue;
    pids.add(Number(pidStr));
  }

  return Array.from(pids).filter((p) => Number.isFinite(p) && p > 0);
}

function isPidRunningWindows(pid) {
  const out = safeExec(`tasklist /FI "PID eq ${pid}"`);
  return /\b\d+\b/.test(String(out)) && new RegExp(`\\b${pid}\\b`).test(String(out));
}

async function killPidWindowsWithRetries(pid, maxRetries = 5) {
  for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
    safeExec(`taskkill /PID ${pid} /T /F`, { stdio: 'inherit' });
    await sleep(300);
    if (!isPidRunningWindows(pid)) return true;
    if (attempt < maxRetries) await sleep(700);
  }
  return !isPidRunningWindows(pid);
}

async function terminateOldInstancesBeforeBuild() {
  const port = readApiPort();

  const oldPid = readPidFile();
  if (oldPid && process.platform === 'win32') {
    console.log(`Found old pid file: ${PID_FILE} (PID=${oldPid}), terminating...`);
    await killPidWindowsWithRetries(oldPid);
  }

  if (process.platform === 'win32') {
    const pids = listListeningPidsOnPortWindows(port);
    if (pids.length > 0) {
      console.log(`Port ${port} is occupied by PIDs: ${pids.join(', ')}, terminating...`);
      for (const pid of pids) await killPidWindowsWithRetries(pid);
    }
  }
}

function syncFrontendDistToApiBin() {
  const src = path.join(FE_DIR, 'dist');
  const dst = path.join(API_DIR, 'bin', 'dist');

  if (!existsSync(src)) {
    throw new Error(`Frontend dist not found: ${src} (run node start_build_fe_cheezmil-log.mjs first)`);
  }

  // 不主动删除目录：
  // - 旧策略“覆盖式同步”会导致 dst 累积历史 build 产物，最终被 go:embed 打进 exe，体积爆炸
  // - 新策略：将旧 dist 目录重命名备份，再同步一份全新的 dist（不执行删除）
  if (existsSync(dst)) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backup = `${dst}__backup__${timestamp}`;
    renameSync(dst, backup);
  }
  mkdirSync(dst, { recursive: true });
  cpSync(src, dst, { recursive: true, force: true });
}

function readRootVersion() {
  try {
    const v = String(readFileSync(ROOT_VERSION_FILE, 'utf8') || '').trim();
    return v || 'local';
  } catch {
    return 'local';
  }
}

function readGitHashShort() {
  const out = safeExec('git rev-parse --short HEAD', { cwd: ROOT });
  const v = String(out || '').trim().split(/\s+/)[0] || '';
  return v || 'local';
}

async function buildProject() {
  await terminateOldInstancesBeforeBuild();

  console.log('Syncing frontend dist -> cheezmil-log-be/bin/dist ...');
  syncFrontendDistToApiBin();

  console.log('Building backend (Go, embed dist)...');
  console.log(`Output: ${OUT_FILE}`);

  const version = readRootVersion();
  const gitHash = readGitHashShort();
  const ldflags = `-s -w -X main.Version=${version} -X main.GitHash=${gitHash}`;

  const child = spawn(
    'go',
    ['build', '-trimpath', '-ldflags', ldflags, '-o', OUT_FILE, './bin'],
    {
      stdio: 'inherit',
      shell: false,
      cwd: API_DIR,
    },
  );

  child.on('close', (code) => {
    if (code === 0) {
      console.log('Backend built successfully.');
    } else {
      console.error(`Backend build failed, exit code ${code}`);
    }
    process.exit(code ?? 1);
  });

  child.on('error', (err) => {
    console.error('Failed to start build process:', err);
    process.exit(1);
  });
}

buildProject().catch((e) => {
  console.error('Backend build failed:', e);
  process.exit(1);
});
