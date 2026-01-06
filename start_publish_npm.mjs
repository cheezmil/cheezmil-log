import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import readline from 'node:readline';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname);

function die(message, code = 1) {
  console.error(message);
  process.exit(code);
}

function run(cmd, args, options = {}) {
  const result = spawnSync(cmd, args, { stdio: 'inherit', shell: false, ...options });
  if ((result.status ?? 0) !== 0) process.exit(result.status ?? 1);
  return result;
}

function runShell(command, options = {}) {
  const result = spawnSync(command, { stdio: 'inherit', shell: true, ...options });
  if ((result.status ?? 0) !== 0) process.exit(result.status ?? 1);
  return result;
}

function getGitText(args, cwd) {
  const result = spawnSync('git', args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: false,
  });
  if ((result.status ?? 0) !== 0) return null;
  return (result.stdout ?? '').trim();
}

function ensureSdkGitPreconditions() {
  const cwd = ROOT;
  const requiredRemote = 'gitea';

  const branch = getGitText(['rev-parse', '--abbrev-ref', 'HEAD'], cwd);
  if (!branch) die('[sdk] Not a git repository (missing .git).');
  if (branch !== 'main') {
    die(`[sdk] 当前分支为 ${branch}，但 SDK 发布要求在 main 分支执行（lerna allowBranch=main）。`);
  }

  const remoteUrl = getGitText(['remote', 'get-url', requiredRemote], cwd);
  if (!remoteUrl) {
    const existingRemotes = getGitText(['remote'], cwd) ?? '(none)';
    die(
      `[sdk] 缺少 git remote '${requiredRemote}'，lerna publish 会默认使用 origin 导致报错。\n` +
        `当前 remotes: ${existingRemotes}\n` +
        `请先配置远端（示例）：git remote add ${requiredRemote} <url>`
    );
  }
}

function ensureGitClean(scope, cwd) {
  const out = getGitText(['status', '--porcelain'], cwd);
  if (out && out.length > 0) {
    const preview = out.split(/\r?\n/).slice(0, 20).join('\n');
    die(`[${scope}] git 工作区不干净（请先提交/暂存/还原修改后再发布）：\n${preview}`);
  }
}

function ensureNpmLogin(scope, cwd) {
  const result = spawnSync('npm', ['whoami'], {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: false,
  });
  if ((result.status ?? 0) !== 0) {
    const stderr = (result.stderr ?? '').trim();
    die(
      `[${scope}] npm whoami 失败，可能还未登录 npm。\n` +
        `请先执行：npm login\n` +
        (stderr ? `\n错误信息：${stderr}` : '')
    );
  }
}

function parseArgValue(args, key) {
  const prefix = `${key}=`;
  const hit = args.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : null;
}

function hasFlag(args, ...names) {
  return names.some((n) => args.includes(n));
}

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function writeJsonPretty(p, obj) {
  const text = `${JSON.stringify(obj, null, 2)}\n`;
  fs.writeFileSync(p, text, 'utf8');
}

function printHelp() {
  console.log(`
Usage:
  node start_publish_npm.mjs <sdk|be> [options]

Examples:
  node start_publish_npm.mjs sdk --bump=patch
  node start_publish_npm.mjs sdk --bump=beta
  node start_publish_npm.mjs be --set-version=0.0.1 --platforms=win32-x64

Notes:
  - 你已登录 npm（npm whoami OK）后再执行。
  - be 的主包依赖平台包版本；建议先发布所有平台包，再发布主包。
  - 传 --interactive 或在无参数时，会进入交互式选择。
`);
}

function printHelpSdk() {
  console.log(`
Usage:
  node start_publish_npm.mjs sdk [options]

Options:
  --bump=patch|minor|major|beta   使用 cheezmil-log-sdk/package.json 内的 release 脚本发布
  --precheck-only                仅做发布前检查（不执行 lerna publish）
  --skip-git-clean-check         跳过 git 工作区干净检查（不推荐）
  --skip-npm-whoami-check        跳过 npm 登录检查（不推荐）

Examples:
  node start_publish_npm.mjs sdk --bump=patch
  node start_publish_npm.mjs sdk --bump=beta
`);
}

function publishSdk(args) {
  const bump = parseArgValue(args, '--bump') ?? 'patch';
  const sdkDir = path.join(ROOT, 'cheezmil-log-sdk');
  const precheckOnly = hasFlag(args, '--precheck-only');
  const skipGitCleanCheck = hasFlag(args, '--skip-git-clean-check');
  const skipNpmWhoamiCheck = hasFlag(args, '--skip-npm-whoami-check');

  const scriptMap = {
    patch: 'release:patch',
    minor: 'release:minor',
    major: 'release:major',
    beta: 'release:beta',
  };
  const script = scriptMap[bump];
  if (!script) die(`Unknown --bump=${bump}. Expected: patch|minor|major|beta`);

  console.log(`[sdk] cwd=${sdkDir}`);
  ensureSdkGitPreconditions();
  if (!skipGitCleanCheck) ensureGitClean('sdk', ROOT);
  if (!skipNpmWhoamiCheck) ensureNpmLogin('sdk', sdkDir);
  run('pnpm', ['install'], { cwd: sdkDir });
  if (precheckOnly) return;
  run('pnpm', [script], { cwd: sdkDir });
}

function createRl() {
  return readline.createInterface({ input: process.stdin, output: process.stdout });
}

function question(rl, q) {
  return new Promise((resolve) => rl.question(q, resolve));
}

async function pickOne(rl, title, choices, defaultValue) {
  console.log(`\n${title}`);
  for (let i = 0; i < choices.length; i++) {
    const mark = choices[i] === defaultValue ? ' (默认)' : '';
    console.log(`  ${i + 1}) ${choices[i]}${mark}`);
  }
  const prompt = `请输入序号（1-${choices.length}，直接回车选默认）: `;
  const ansRaw = (await question(rl, prompt)).trim();
  if (!ansRaw) return defaultValue;

  const n = Number(ansRaw);
  if (!Number.isFinite(n) || !Number.isInteger(n)) die(`Invalid input: ${ansRaw}`);
  if (n < 1 || n > choices.length) die(`Invalid choice number: ${n}`);
  return choices[n - 1];
}

async function confirm(rl, title, defaultNo = true) {
  const hint = defaultNo ? 'y/N' : 'Y/n';
  const ans = (await question(rl, `${title} (${hint}): `)).trim().toLowerCase();
  if (!ans) return !defaultNo;
  return ans === 'y' || ans === 'yes';
}

function getBePlatformInfo() {
  return [
    { key: 'win32-x64', dirName: 'cheezmil-log-be-win32-x64', exe: 'cheezmil-log-be.exe' },
    { key: 'linux-x64', dirName: 'cheezmil-log-be-linux-x64', exe: 'cheezmil-log-be' },
    { key: 'darwin-x64', dirName: 'cheezmil-log-be-darwin-x64', exe: 'cheezmil-log-be' },
    { key: 'darwin-arm64', dirName: 'cheezmil-log-be-darwin-arm64', exe: 'cheezmil-log-be' },
  ];
}

function printHelpBe() {
  console.log(`
Usage:
  node start_publish_npm.mjs be [options]

Options:
  --set-version=x.y.z         同步设置主包与平台包版本，并更新主包 optionalDependencies 版本
  --platforms=a,b,c           要发布的平台包列表（例如 win32-x64,linux-x64,darwin-x64,darwin-arm64）
  --build                      在发布前构建二进制（默认仅构建当前平台；搭配 --platforms 可逐个构建）
  --publish                    执行 npm publish（会实际发布到 npm）
  --skip-git-clean-check       跳过 git 工作区干净检查（不推荐）
  --skip-npm-whoami-check      跳过 npm 登录检查（不推荐）

Examples:
  node start_publish_npm.mjs be --set-version=0.0.1 --platforms=win32-x64 --build --publish

Notes:
  - 在 Windows 上通常只能稳定构建 win32-x64；其它平台建议用 CI/对应系统构建再发布。
  - 发布顺序建议：先发布平台包，再发布主包 @cheezmil/cheezmil-log-be。
`);
}

function publishBe(args) {
  const cliDir = path.join(ROOT, 'cheezmil-log-cli');
  const platformsRoot = path.join(cliDir, 'platforms');
  const mainPkgPath = path.join(cliDir, 'package.json');

  const platformsCsv = parseArgValue(args, '--platforms');
  const requested = platformsCsv ? platformsCsv.split(',').map((s) => s.trim()).filter(Boolean) : [];

  const setVersion = parseArgValue(args, '--set-version');
  const doBuild = hasFlag(args, '--build');
  const doPublish = hasFlag(args, '--publish');
  const skipGitCleanCheck = hasFlag(args, '--skip-git-clean-check');
  const skipNpmWhoamiCheck = hasFlag(args, '--skip-npm-whoami-check');

  if (!doBuild && !doPublish) {
    die('For be, you must specify at least one of: --build, --publish');
  }

  const bePlatformDefs = getBePlatformInfo();
  const platformDefs =
    requested.length === 0
      ? []
      : requested.map((k) => {
          const def = bePlatformDefs.find((d) => d.key === k);
          if (!def) die(`Unknown platform: ${k}`);
          return def;
        });

  if (setVersion) {
    const mainPkg = readJson(mainPkgPath);
    mainPkg.version = setVersion;
    for (const def of bePlatformDefs) {
      if (!mainPkg.optionalDependencies) mainPkg.optionalDependencies = {};
      const depName = `@cheezmil/${def.dirName}`;
      mainPkg.optionalDependencies[depName] = setVersion;
    }
    writeJsonPretty(mainPkgPath, mainPkg);

    for (const def of bePlatformDefs) {
      const pkgPath = path.join(platformsRoot, def.dirName, 'package.json');
      const pkg = readJson(pkgPath);
      pkg.version = setVersion;
      writeJsonPretty(pkgPath, pkg);
    }

    console.log(`[be] version synced to ${setVersion}`);
  }

  if (doBuild) {
    if (platformDefs.length === 0) {
      console.log('[be] building current platform binary...');
      run('node', [path.join(cliDir, 'scripts', 'build-binaries.mjs')], { cwd: ROOT });
    } else {
      for (const def of platformDefs) {
        console.log(`[be] building ${def.key}...`);
        run('node', [path.join(cliDir, 'scripts', 'build-binaries.mjs'), `--target=${def.key}`], { cwd: ROOT });
      }
    }
  }

  if (doPublish) {
    if (platformDefs.length === 0) {
      die('For be --publish, please pass --platforms=... (publish platform packages first).');
    }
    if (!skipGitCleanCheck) ensureGitClean('be', ROOT);
    if (!skipNpmWhoamiCheck) ensureNpmLogin('be', cliDir);

    for (const def of platformDefs) {
      const pkgDir = path.join(platformsRoot, def.dirName);
      const exePath = path.join(pkgDir, 'bin', def.exe);
      if (!fs.existsSync(exePath)) {
        die(`[be] Missing binary: ${exePath}\nRun build first: node start_publish_npm.mjs be --build --platforms=${def.key}`);
      }
      console.log(`[be] npm publish (platform) cwd=${pkgDir}`);
      run('npm', ['publish'], { cwd: pkgDir });
    }

    console.log(`[be] npm publish (main) cwd=${cliDir}`);
    run('npm', ['publish'], { cwd: cliDir });
  }
}

async function interactive() {
  const rl = createRl();
  try {
    const cmd = await pickOne(rl, '选择要发布的目标', ['sdk', 'be'], 'sdk');

    if (cmd === 'sdk') {
      const bump = await pickOne(rl, '选择 SDK 发布类型', ['patch', 'minor', 'major', 'beta'], 'patch');
      const ok = await confirm(rl, `确认执行：SDK 发布 (${bump})？`, true);
      if (!ok) die('Canceled.');
      publishSdk([`--bump=${bump}`]);
      return;
    }

    const version = (await question(rl, '设置 be 版本号（例如 0.0.1，留空则不改版本）: ')).trim();
    const platforms = (await question(
      rl,
      '选择 be 平台（逗号分隔，例如 win32-x64,linux-x64,darwin-x64,darwin-arm64）: ',
    ))
      .trim()
      .replace(/\s+/g, '');
    if (!platforms) die('No platforms provided.');

    const doBuild = await confirm(rl, '是否先构建二进制？', false);
    const doPublish = await confirm(rl, '是否执行 npm publish（会真实发布）？', true);

    const args = [];
    if (version) args.push(`--set-version=${version}`);
    args.push(`--platforms=${platforms}`);
    if (doBuild) args.push('--build');
    if (doPublish) args.push('--publish');

    const ok = await confirm(rl, `确认执行：be ${args.join(' ')} ？`, true);
    if (!ok) die('Canceled.');
    publishBe(args);
  } finally {
    rl.close();
  }
}

const argv = process.argv.slice(2);
const cmd = argv[0];
const args = argv.slice(1);

if (hasFlag(argv, '--help', '-h')) {
  printHelp();
  process.exit(0);
}

if (!cmd || hasFlag(argv, '--interactive')) {
  if (!process.stdin.isTTY) die('Interactive mode requires a TTY.');
  await interactive();
  process.exit(0);
}

if (cmd === 'sdk') {
  if (hasFlag(args, '--help', '-h')) {
    printHelpSdk();
    process.exit(0);
  }
  publishSdk(args);
  process.exit(0);
}

if (cmd === 'be') {
  if (hasFlag(args, '--help', '-h')) {
    printHelpBe();
    process.exit(0);
  }
  publishBe(args);
  process.exit(0);
}

die(`Unknown command: ${cmd}`);
