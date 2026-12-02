// Deliberately small, local-only starter. Task Desk is the single template source.
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const [slug, name, ...extra] = process.argv.slice(2);
const usage = 'Usage: node scripts/create-uaf-app.mjs <lowercase-app-id> "<Display Name>"';
if (!slug || !name || extra.length || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(slug) ||
    slug.length < 2 || slug.length > 48 || !/^[A-Za-z0-9][A-Za-z0-9 -]{1,59}$/.test(name) ||
    name !== name.trim() || ['task-demo', 'task-desk', 'reference-app', 'household-vault'].includes(slug)) {
  console.error(usage + '\nChoose a unique 2–48 character app ID and a plain display name.');
  process.exit(1);
}
const source = join(root, 'apps', 'task-demo');
const destination = join(root, 'apps', slug);
const lockPath = join(root, 'pnpm-lock.yaml');
const lock = readFileSync(lockPath, 'utf8');
const marker = '  apps/task-demo:\n';
const importer = '  apps/' + slug + ':';
if (existsSync(destination) || lock.split('\n').includes(importer)) {
  throw new Error('App path or lockfile importer already exists; nothing overwritten.');
}
const start = lock.indexOf(marker);
if (start < 0 || lock.indexOf(marker, start + marker.length) >= 0) throw new Error('Missing or duplicate template importer.');
const rest = lock.slice(start + marker.length);
const next = /\n {2}(?:apps\/|domains\/|packages\/)[^\n]+:\n/.exec(rest);
if (!next) throw new Error('Unexpected lockfile importer layout. No files written.');
const end = start + marker.length + next.index;
const block = lock.slice(start, end);
const nextLock = lock.slice(0, end) + '\n' + block.replace(marker, importer + '\n') + lock.slice(end);
// Allowlisted files only. Never copy environment files, credentials, build output or data.
const paths = [
  'package.json', 'tsconfig.json', 'vite.config.mjs', 'index.html',
  'src/manifest.ts', 'src/tasks.ts', 'src/tasks.test.ts',
  'src/App.tsx', 'src/main.tsx', 'src/styles.css', 'tests/browser.mjs', 'README.md',
];
const content = paths.map(path => {
  const value = readFileSync(join(source, path), 'utf8');
  return [path, value.replace(/task-demo|task-desk|Task Desk/g, token => token === 'Task Desk' ? name : slug)];
});
const temporaryLock = join(root, '.pnpm-lock.uaf-' + process.pid + '.tmp');
let ownsDestination = false;
let ownsTemporaryLock = false;
try {
  mkdirSync(destination);
  ownsDestination = true;
  for (const [path, value] of content) {
    const target = join(destination, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, value, { flag: 'wx' });
  }
  writeFileSync(temporaryLock, nextLock, { flag: 'wx' });
  ownsTemporaryLock = true;
  // No dependency versions or shared packages are changed. Frozen installation
  // independently checks the new importer against the generated manifest.
  renameSync(temporaryLock, lockPath);
  ownsTemporaryLock = false;
} catch (error) {
  if (ownsTemporaryLock) rmSync(temporaryLock, { force: true });
  if (ownsDestination) rmSync(destination, { recursive: true, force: true });
  throw error;
}
console.log('Created apps/' + slug + ' using the existing UAF task starter.');
console.log('Synthetic session-only sample; no persistence, authentication or sync.');
console.log('Next: pnpm install --frozen-lockfile');
console.log('Build: pnpm exec turbo build --filter=@uaf/' + slug);
console.log('Run: pnpm --filter @uaf/' + slug + ' exec vite preview --host 127.0.0.1 --port 4180');
