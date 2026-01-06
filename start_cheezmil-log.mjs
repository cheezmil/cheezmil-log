import { execSync, spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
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

const PID_FILE = path.join(ROOT, 'start_cheezmil-log-be.pid');
// 运行时产物统一放到后端目录内，避免污染仓库根目录
const RUNTIME_DIR = path.join(API_DIR, '.runtime');
const EXE_FILE =
  process.platform === 'win32'
    ? path.join(RUNTIME_DIR, 'cheezmil-log-be.exe')
    : path.join(RUNTIME_DIR, 'cheezmil-log-be');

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
  // tasklist 返回表格；未找到时通常包含 "No tasks are running"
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

async function terminateOldBackendProcesses(port) {
  const currentPid = process.pid;

  // 1) 先按 pid 文件尝试终止
  const oldPid = readPidFile();
  if (oldPid && oldPid !== currentPid) {
    console.log(`Found old pid file: ${PID_FILE} (PID=${oldPid}), terminating...`);
    if (process.platform === 'win32') {
      await killPidWindowsWithRetries(oldPid);
    } else {
      try {
        process.kill(oldPid, 'SIGTERM');
      } catch {
        // ignore
      }
      await sleep(500);
    }
  }

  // 2) 再按端口查占用并终止（端口不许变）
  if (process.platform === 'win32') {
    const pids = listListeningPidsOnPortWindows(port).filter((p) => p !== currentPid);
    if (pids.length === 0) return;

    console.log(`Port ${port} is occupied by PIDs: ${pids.join(', ')}, terminating...`);
    for (const pid of pids) {
      await killPidWindowsWithRetries(pid);
    }
    await sleep(300);
    return;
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

function readApiPort(configPath) {
  try {
    const raw = String(readFileSync(configPath, 'utf8') || '');
    const cfg = parseSimpleYml(raw);
    const port = String(cfg.port || '1122').trim();
    return port || '1122';
  } catch {
    return '1122';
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

async function start() {
  if (!existsSync(API_BIN_DIR)) mkdirSync(API_BIN_DIR, { recursive: true });

  const configPath = ensureUserConfigFile();
  const apiPort = readApiPort(configPath);

  await terminateOldBackendProcesses(apiPort);

  if (!existsSync(EXE_FILE)) {
    console.error(`错误：未找到编译产物 ${EXE_FILE}`);
    console.error('请先依次执行：');
    console.error('- `node start_build_fe_cheezmil-log-web.mjs`');
    console.error('- `node start_build_be_cheezmil-log-api.mjs`');
    process.exit(1);
  }

  console.log('Starting backend (production-like via npx)...');
  console.log(`Config: ${configPath}`);
  console.log('MCP endpoint will be: http://<host>:<port>/mcp');

  const child = spawn('npx', ['-y', '--', EXE_FILE], {
    stdio: 'inherit',
    shell: true,
    cwd: API_BIN_DIR,
  });

  console.log(`Backend process spawned. PID=${child.pid}`);

  let pidToWrite = child.pid;
  if (process.platform === 'win32') {
    // npx/cmd 链路下 pid 可能不是实际监听进程；写监听 PID 更可靠
    const timeoutMs = 60000;
    const listenPid = await waitForListeningPidWindows(apiPort, timeoutMs);
    if (listenPid) {
      pidToWrite = listenPid;
      if (listenPid !== child.pid) {
        console.log(`Listening process PID=${listenPid} (spawn PID=${child.pid})`);
      }
    }
  }

  writeFileSync(PID_FILE, String(pidToWrite));
  console.log(`Backend started. PID=${pidToWrite} (pid file: ${PID_FILE})`);

  child.on('close', (code) => {
    console.log(`Backend exited with code=${code}`);
    process.exit(code ?? 0);
  });

  child.on('error', (err) => {
    console.error('Failed to start backend process:', err);
    process.exit(1);
  });
}

start().catch((e) => {
  console.error('Backend startup failed:', e);
  process.exit(1);
});
