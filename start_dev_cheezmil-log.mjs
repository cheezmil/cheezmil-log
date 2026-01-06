import { execSync, spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import os from 'os';
import net from 'net';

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

const FE_DIR = path.join(ROOT, 'cheezmil-log-fe');
const API_DIR = path.join(ROOT, 'cheezmil-log-be');
const API_BIN_DIR = path.join(API_DIR, 'bin');

const PID_FILE_BE = path.join(ROOT, 'start_dev_cheezmil-log-be.pid');
const PID_FILE_FE = path.join(ROOT, 'start_dev_cheezmil-log-fe.pid');

const RUNTIME_DIR = path.join(API_DIR, '.runtime');
const EXE_FILE =
  process.platform === 'win32'
    ? path.join(RUNTIME_DIR, 'cheezmil-log-be.exe')
    : path.join(RUNTIME_DIR, 'cheezmil-log-be');

const DEFAULT_FE_PORT = 5173;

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
    writeFileSync(configPath, stringifySimpleYml(cfg));
  }

  return configPath;
}

function readApiPort() {
  const configPath = ensureUserConfigFile();
  try {
    const raw = String(readFileSync(configPath, 'utf8') || '');
    const cfg = parseSimpleYml(raw);
    const port = Number(String(cfg.port || '').trim());
    if (Number.isFinite(port) && port > 0) return port;
  } catch {}
  return 1122;
}

function readPidFile(filePath) {
  if (!existsSync(filePath)) return null;
  const pidStr = String(readFileSync(filePath, 'utf8') || '').trim();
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

    if (attempt < maxRetries) {
      await sleep(700);
    }
  }
  return !isPidRunningWindows(pid);
}

async function findFreePort(preferredPort) {
  const tryListenOnce = (port) =>
    new Promise((resolve) => {
      const server = net.createServer();
      server.unref();
      server.once('error', () => resolve(false));
      server.listen(port, '127.0.0.1', () => {
        server.close(() => resolve(true));
      });
    });

  if (await tryListenOnce(preferredPort)) return preferredPort;

  for (let port = preferredPort + 1; port <= preferredPort + 200; port += 1) {
    // eslint-disable-next-line no-await-in-loop
    if (await tryListenOnce(port)) return port;
  }

  throw new Error(`Failed to find free port in range ${preferredPort}-${preferredPort + 200}`);
}

async function terminateOldInstances() {
  const currentPid = process.pid;
  const apiPort = readApiPort();
  const vitePort = readPidFile(PID_FILE_FE);

  for (const pidFile of [PID_FILE_BE, PID_FILE_FE]) {
    const oldPid = readPidFile(pidFile);
    if (oldPid && oldPid !== currentPid && process.platform === 'win32') {
      console.log(`Found old pid file: ${pidFile} (PID=${oldPid}), terminating...`);
      await killPidWindowsWithRetries(oldPid);
    }
  }

  if (process.platform === 'win32') {
    const ports = [apiPort, DEFAULT_FE_PORT];
    if (Number.isFinite(vitePort) && vitePort > 0) ports.push(vitePort);
    for (const port of ports) {
      const pids = listListeningPidsOnPortWindows(port).filter((p) => p !== currentPid);
      if (pids.length === 0) continue;
      console.log(`Port ${port} is occupied by PIDs: ${pids.join(', ')}, terminating...`);
      for (const pid of pids) await killPidWindowsWithRetries(pid);
    }
  }
}

async function waitForListeningPidWindows(port, timeoutMs) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    const pids = listListeningPidsOnPortWindows(port);
    if (pids.length > 0) return pids[0];
    await sleep(500);
  }
  return null;
}

async function startBackend() {
  if (!existsSync(API_BIN_DIR)) mkdirSync(API_BIN_DIR, { recursive: true });

  if (!existsSync(EXE_FILE)) {
    console.error(`错误：未找到后端编译产物 ${EXE_FILE}`);
    console.error('请先执行：`node start_build_be_cheezmil-log.mjs`');
    process.exit(1);
  }

  console.log('Starting backend (dev helper, no rebuild)...');
  const apiPort = readApiPort();
  const child = spawn(EXE_FILE, [], {
    stdio: 'inherit',
    shell: true,
    cwd: API_BIN_DIR,
    env: {
      ...process.env,
      CHEEZMIL_LOG_DEV_VITE_PROXY: process.env.CHEEZMIL_LOG_DEV_VITE_PROXY || '',
      // 避免机器上全局 AUTH_PASSWORD 污染导致本地 dev 误弹“访问认证”
      AUTH_PASSWORD: '',
      JWT_SECRET: '',
      JWT_EXPIRATION_HOURS: '',
    },
  });

  let pidToWrite = child.pid;
  if (process.platform === 'win32') {
    const listenPid = await waitForListeningPidWindows(apiPort, 60000);
    if (listenPid) pidToWrite = listenPid;
  }
  writeFileSync(PID_FILE_BE, String(pidToWrite));
  console.log(`Backend started. PID=${pidToWrite} (pid file: ${PID_FILE_BE})`);

  return child;
}

async function startFrontend(vitePort, apiPort) {
  if (!existsSync(FE_DIR)) {
    console.error(`错误：未找到前端目录 ${FE_DIR}`);
    process.exit(1);
  }

  console.log('Starting frontend Vite dev server...');
  const child = spawn('pnpm', ['run', 'start:client', '--', '--host', '0.0.0.0', '--port', String(vitePort)], {
    stdio: 'inherit',
    shell: true,
    cwd: FE_DIR,
    env: {
      ...process.env,
      VITE_API_BASE: `http://localhost:${apiPort}`,
    },
  });

  let pidToWrite = child.pid;
  if (process.platform === 'win32') {
    const listenPid = await waitForListeningPidWindows(vitePort, 60000);
    if (listenPid) pidToWrite = listenPid;
  }
  writeFileSync(PID_FILE_FE, String(pidToWrite));
  console.log(`Frontend started. PID=${pidToWrite} (pid file: ${PID_FILE_FE})`);

  return child;
}

async function start() {
  await terminateOldInstances();

  const apiPort = readApiPort();
  const vitePort = await findFreePort(DEFAULT_FE_PORT);

  process.env.CHEEZMIL_LOG_DEV_VITE_PROXY = `http://localhost:${vitePort}`;
  const be = await startBackend();
  const fe = await startFrontend(vitePort, apiPort);

  console.log(`Dev single-port entry: http://localhost:${apiPort}/`);
  console.log(`(internal) Vite dev server: http://localhost:${vitePort}/`);

  process.on('SIGINT', () => {
    try {
      fe?.kill?.('SIGINT');
    } catch {}
    try {
      be?.kill?.('SIGINT');
    } catch {}
  });
}

start().catch((e) => {
  console.error('Dev startup failed:', e);
  process.exit(1);
});
