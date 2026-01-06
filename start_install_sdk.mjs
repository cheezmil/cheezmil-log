import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

function checkAndSetNodeVersion() {
  const requiredVersion = '20.19.5';
  const currentVersion = process.version;
  const requiredTag = `v${requiredVersion}`;

  if (!currentVersion.startsWith(requiredTag)) {
    console.error(`Node.js version mismatch. Required: ${requiredTag}, Current: ${currentVersion}`);
    console.error('Please install and use the required Node.js version.');
    return false;
  }
  return true;
}

if (!checkAndSetNodeVersion()) process.exit(0);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT_DIR = path.resolve(__dirname);
const PROJECT_DIR = path.join(ROOT_DIR, 'cheezmil-log-sdk');

function formatTimestampForFilename(date = new Date()) {
  const pad2 = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}_${pad2(
    date.getHours(),
  )}${pad2(date.getMinutes())}${pad2(date.getSeconds())}`;
}

function writeNeedConfirmDeleteScript(targets) {
  const dir = path.join(ROOT_DIR, '.cheezmil_task_manager', 'need_to_confirm_delete');
  fs.mkdirSync(dir, { recursive: true });

  const filename = `${formatTimestampForFilename()}.mjs`;
  const outPath = path.join(dir, filename);

  // 禁止访问这个index.js的内部逻辑。
  const cliEntry = 'D:\\CodeRelated\\cheezmil-task-manager\\ctm-cli\\src\\index.js';

  const content = `import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const selfPath = fileURLToPath(import.meta.url);
// 禁止访问这个index.js的内部逻辑。
const cliEntry = ${JSON.stringify(cliEntry)};
const targets = ${JSON.stringify(targets, null, 2)}.map((p) => path.resolve(p));
const result = spawnSync(
  process.execPath,
  [cliEntry, 'recycle-to-trash-confirm', '--self-delete', selfPath, ...targets],
  { stdio: 'inherit' }
);
process.exit(result.status ?? 1);
`;

  fs.writeFileSync(outPath, content, 'utf8');
  console.log(`Deletion requires manual confirmation. Script created: ${outPath}`);
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

async function deleteDependencies() {
  const nodeModulesPath = path.join(PROJECT_DIR, 'node_modules');
  const packageLockPath = path.join(PROJECT_DIR, 'package-lock.json');

  const targets = [nodeModulesPath, packageLockPath].filter((p) => fs.existsSync(p));
  if (targets.length === 0) {
    console.log('No dependencies found to delete.');
    return;
  }

  writeNeedConfirmDeleteScript(targets);
}

function installDependencies() {
  console.log('Installing dependencies (pnpm)...');
  const child = spawn('pnpm', ['install'], {
    stdio: 'inherit',
    shell: true,
    cwd: PROJECT_DIR,
  });

  child.on('close', (code) => process.exit(code ?? 0));
  child.on('error', (err) => {
    console.error('Failed to start installation process:', err);
    process.exit(1);
  });
}

async function main() {
  const nodeModulesExists = fs.existsSync(path.join(PROJECT_DIR, 'node_modules'));
  const forceReinstall = process.argv.includes('--force') || process.argv.includes('-f');

  if (!fs.existsSync(PROJECT_DIR)) {
    console.error(`Project directory not found: ${PROJECT_DIR}`);
    process.exit(1);
  }

  if (process.argv.includes('--help') || process.argv.includes('-h')) {
    console.log(`
Usage:
  node start_install_sdk.mjs [options]

Options:
  --force, -f    生成“待确认删除脚本”并退出（不直接删除）
  --help, -h     Display this help information

Examples:
  node start_install_sdk.mjs
  node start_install_sdk.mjs --force
`);
    process.exit(0);
  }

  if (nodeModulesExists) {
    if (forceReinstall) {
      console.log('Detected --force parameter, but deletion requires manual confirmation.');
      await deleteDependencies();
      return;
    }

    if (!process.stdin.isTTY) {
      installDependencies();
      return;
    }

    rl.question(
      'Detected installed dependencies (node_modules). Do you want to delete and reinstall? (y/N): ',
      async (answer) => {
        if (answer.toLowerCase() === 'y') {
          await deleteDependencies();
          return;
        }
        installDependencies();
      },
    );
    return;
  }

  installDependencies();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => rl.close());
