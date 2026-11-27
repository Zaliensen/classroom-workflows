import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {checkLocalLinks, checkRuntime, checkCatalog} from './checks.mjs';

function fixture(run) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'classroom-verifier-'));
  const write = (name, text) => {
    const filename = path.join(root, name);
    fs.mkdirSync(path.dirname(filename), {recursive: true});
    fs.writeFileSync(filename, text);
  };
  try { run(root, write); } finally { fs.rmSync(root, {recursive: true, force: true}); }
}

test('literal links resolve queries, spaces and anchors without executing scripts or fetching external URLs', () => fixture((root, write) => {
  write('index.html', '<a href="child%20page.html?mode=1#section">Go</a><a href="https://example.invalid/">External</a><script>throw Error("never execute"); const x = `<a href="not-a-live-link.html">`;</script>');
  write('child page.html', '<h1 id="section">Section</h1>');
  assert.deepEqual(checkLocalLinks(root).issues, []);
}));

test('missing paths, wrong-case filenames and missing anchors fail the link gate', () => fixture((root, write) => {
  write('index.html', '<a href="missing.html">Missing</a><a href="PAGE.html">Case</a><a href="page.html#missing">Anchor</a>');
  write('page.html', '<h1 id="present">Present</h1>');
  assert.equal(checkLocalLinks(root).issues.length, 3);
}));

test('Markdown instructions inside code blocks do not create false links', () => fixture((root, write) => {
  write('README.md', '# Read this\n\n[Section](#read-this)\n\n```md\n[Example](missing.md)\n```\n');
  assert.deepEqual(checkLocalLinks(root).issues, []);
}));

test('mirror check catches stale bytes and unapproved runtime files', () => fixture((root, write) => {
  write('source/projects/demo/index.html', 'current');
  write('site/demos/demo/index.html', 'stale');
  write('site/demos/demo/private.txt', 'invented fixture');
  const result = checkRuntime(path.join(root, 'source'), {projects: [{slug: 'demo', files: ['index.html']}]}, path.join(root, 'site'));
  assert.equal(result.issues.length, 2);
  assert(result.issues.some(issue => issue.includes('content differs')));
  assert(result.issues.some(issue => issue.includes('outside runtime manifest')));
}));

test('mirror accepts only explicit note links and line-ending conversion, not other content changes', () => fixture((root, write) => {
  write('source/projects/demo/index.html', '<a href="README.md">Notes</a>\n');
  write('site/demos/demo/index.html', '<a href="../../projects/demo.html">Notes</a>\r\n');
  const manifest = {projects: [{slug: 'demo', files: ['index.html'], portfolioLinks: {'README.md': '../../projects/demo.html'}}]};
  assert.deepEqual(checkRuntime(path.join(root, 'source'), manifest, path.join(root, 'site')).issues, []);
  write('site/demos/demo/index.html', '<a href="../../projects/demo.html">Changed behavior</a>\r\n');
  assert.equal(checkRuntime(path.join(root, 'source'), manifest, path.join(root, 'site')).issues.length, 1);
}));

test('catalog rejects an existing project that was omitted from its package list', () => fixture((root, write) => {
  write('catalog.json', JSON.stringify({packages: [{slug: 'listed-project'}]}));
  write('projects/listed-project/README.md', '# Listed');
  assert.deepEqual(checkCatalog(root).issues, []);
  write('projects/omitted-project/README.md', '# Omitted');
  assert.deepEqual(checkCatalog(root).issues, ['Project folder is missing from catalog: omitted-project']);
}));
