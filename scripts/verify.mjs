import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import vm from 'node:vm';
import {checkLocalLinks, checkCatalog, checkRuntime} from './checks.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const options = {};
for (let index = 2; index < process.argv.length; index++) {
  const key = process.argv[index];
  if (key === '--help') {
    console.log('Usage: node scripts/verify.mjs [--python executable] [--site path-to-portfolio-checkout]');
    process.exit(0);
  }
  if (!['--python', '--site'].includes(key) || !process.argv[index + 1] || process.argv[index + 1].startsWith('--')) throw new Error(`Unknown or incomplete option: ${key}`);
  options[key.slice(2)] = process.argv[++index];
}
if (Number(process.versions.node.split('.')[0]) < 24) throw new Error('Use Node.js 24 or newer.');

let failures = 0;
function report(name, result) {
  if (result.issues.length) {
    failures++;
    console.error(`FAIL ${name}\n${result.issues.map(issue => `  ${issue}`).join('\n')}`);
  } else console.log(`PASS ${name}`);
}
function command(label, executable, args, {cwd = root, timeout = 60000} = {}) {
  console.log(`\n${label}`);
  const result = spawnSync(executable, args, {cwd, stdio: 'inherit', timeout, windowsHide: true, env: {...process.env, PYTHONDONTWRITEBYTECODE: '1'}});
  if (result.error || result.status !== 0) {
    failures++;
    console.error(`FAIL ${label}${result.error ? `: ${result.error.message}` : ` (exit ${result.status})`}`);
  }
}

const tests = [
  'scripts/test-checks.mjs',
  'projects/lesson-evidence-workflow/tests.cjs',
  'projects/animal-habitats/tests/test-core.cjs',
  'projects/animal-habitats/tests/test-interactions.cjs',
  'projects/classroom-reading-studio/tests/test-core.cjs',
  'projects/classroom-reading-studio/tests/test-interactions.cjs',
  'projects/chicken-life-cycle/test_lesson.cjs',
  'projects/world-plate/test_game.cjs',
  'projects/world-food-truck/test_game.cjs',
  'projects/world-literacy-board/test_game.cjs',
  'projects/letter-music-literacy/tests/test-core.cjs',
  'projects/teddy-book-adventure/tests/test-core.cjs',
  'projects/teddy-sequence-party/tests/test-core.cjs',
  'projects/country-literacy-quests/reference/test_reference.cjs',
  'projects/classroom-engineering-casebook/test_excerpts.cjs',
];
for (const file of tests) command(file, process.execPath, [file]);

const candidates = options.python ? [{executable: options.python, prefix: []}] : [
  {executable: 'python3', prefix: []}, {executable: 'python', prefix: []}, {executable: 'py', prefix: ['-3']},
];
const python = candidates.find(candidate => {
  const result = spawnSync(candidate.executable, [...candidate.prefix, '-c', 'import sys; sys.exit(0 if sys.version_info >= (3, 12) else 1)'], {timeout: 5000, windowsHide: true});
  return !result.error && result.status === 0;
});
if (!python) {
  failures++;
  console.error('FAIL Python 3.12+ not found. Use --python with the Python executable path.');
} else command('Synthetic report: unit tests and fresh reproduction', python.executable, [...python.prefix, '-B', 'projects/classroom-data-reports/verify_reproduction.py']);

try {
  report('Catalog project paths', checkCatalog(root));
  const links = checkLocalLinks(root, {storybookRoot: path.join(root, 'projects', 'storybook-theater')});
  report(`Repository literal local links (${links.checked} references in ${links.documents} documents)`, links);
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'runtime-manifest.json'), 'utf8'));
  const runtime = checkRuntime(root, manifest, options.site ? path.resolve(options.site) : null);
  report(`Runtime manifest${options.site ? ' and portfolio content parity (explicit doc links / LF allowed)' : ''} (${runtime.projects.length} projects; ${runtime.sources.length} files)`, runtime);
  let inlineScripts = 0;
  for (const filename of runtime.sources.filter(file => path.extname(file) === '.html')) {
    const text = fs.readFileSync(filename, 'utf8');
    for (const match of text.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
      if (/\bsrc\s*=|\btype\s*=\s*["'](?:application\/ld\+json|application\/json|module)["']/i.test(match[1])) continue;
      new vm.Script(match[2], {filename: path.relative(root, filename)}); // Parse only, never execute.
      inlineScripts++;
    }
  }
  console.log(`PASS Inline classic JavaScript syntax (${inlineScripts} scripts; no execution)`);
  const javascript = runtime.sources.filter(file => path.extname(file) === '.js');
  for (const filename of javascript) new vm.Script(fs.readFileSync(filename, 'utf8'), {filename: path.relative(root, filename)});
  console.log(`PASS Standalone classic JavaScript syntax (${javascript.length} files; no execution)`);
  if (options.site) {
    const siteLinks = checkLocalLinks(path.resolve(options.site));
    report(`Portfolio literal local links (${siteLinks.checked} references in ${siteLinks.documents} documents)`, siteLinks);
  } else console.log('SKIP Portfolio parity: provide --site with a separate portfolio checkout to check deployed-copy inputs.');
} catch (error) {
  failures++;
  console.error(`FAIL Static checks: ${error.message}`);
}

console.log(`\n${failures ? 'FAILED' : 'PASSED'}: ${tests.length} Node test commands, report reproduction and static checks. Storybook install/test/build is separate; see VERIFYING.md.`);
process.exitCode = failures ? 1 : 0;
