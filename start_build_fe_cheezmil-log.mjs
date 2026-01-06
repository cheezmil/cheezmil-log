import { execSync, spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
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
const FE_DIR = path.join(ROOT, 'cheezmil-log-fe');
const FE_DIST_DIR = path.join(FE_DIR, 'dist');
const PID_FILE = path.join(ROOT, 'start_cheezmil-log-be.pid');
const BE_DIST_DIR = path.join(ROOT, 'cheezmil-log-be', 'bin', 'dist');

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

function execOrThrow(command, options = {}) {
  execSync(command, { stdio: 'inherit', shell: true, ...options });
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

async function build() {
  await terminateOldInstancesBeforeBuild();

  console.log('Building required workspace SDK packages (for frontend resolution)...');
  execOrThrow('pnpm -C cheezmil-log-sdk/packages/cheezmil-log-base run build', { cwd: ROOT });

  console.log('Building frontend (cheezmil-log-fe)...');
  console.log(`cwd=${FE_DIR}`);

  const child = spawn('pnpm', ['run', 'build:client'], {
    stdio: 'inherit',
    shell: true,
    cwd: FE_DIR,
  });

  child.on('close', (code) => {
    if (code === 0) {
      console.log('Frontend built successfully.');
      try {
        mkdirSync(BE_DIST_DIR, { recursive: true });
        cpSync(FE_DIST_DIR, BE_DIST_DIR, { recursive: true, force: true });
        console.log(`Synced frontend dist to backend: ${BE_DIST_DIR}`);
        console.log(
          '提示：后端通过 go:embed 打包静态资源，前端改动要生效还需要执行：node start_build_be_cheezmil-log.mjs，然后再 node start_cheezmil-log.mjs',
        );
      } catch (e) {
        console.error('Failed to sync frontend dist to backend:', e);
        process.exit(1);
      }
    } else {
      console.error(`Frontend build failed, exit code ${code}`);
    }
    process.exit(code ?? 1);
  });

  child.on('error', (err) => {
    console.error('Failed to start frontend build process:', err);
    process.exit(1);
  });
}

build().catch((e) => {
  console.error('Frontend build failed:', e);
  process.exit(1);
});
