import fs from 'node:fs';
import path from 'node:path';

const ignoredDirectories = new Set(['.git', 'node_modules', 'dist', 'coverage', '__pycache__', '.venv']);
const slash = value => value.split(path.sep).join('/');

export function filesUnder(root) {
  const files = [];
  for (const item of fs.readdirSync(root, {withFileTypes: true}).sort((a, b) => a.name.localeCompare(b.name))) {
    const filename = path.join(root, item.name);
    if (item.isSymbolicLink()) throw new Error(`Symbolic link is outside this verifier's static-file scope: ${filename}`);
    if (item.isDirectory() && !ignoredDirectories.has(item.name)) files.push(...filesUnder(filename));
    else if (item.isFile()) files.push(filename);
  }
  return files;
}

function inside(root, target) {
  const relative = path.relative(root, target);
  return relative === '' || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative));
}

// Check casing as well as existence, including on case-insensitive Windows disks.
export function exactPath(root, target) {
  if (!inside(root, target)) return false;
  let current = root;
  for (const part of path.relative(root, target).split(path.sep).filter(Boolean)) {
    if (!fs.existsSync(current) || !fs.statSync(current).isDirectory()) return false;
    if (!fs.readdirSync(current).includes(part)) return false;
    current = path.join(current, part);
  }
  return fs.existsSync(current);
}

function decodeEntities(value) {
  return value.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
}

function htmlTags(text) {
  const result = [];
  // Retain script/style opening tags, but do not mistake JS string templates for live HTML.
  for (const match of text.matchAll(/<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>|<[^>]+>/gi)) {
    if (!match[0].startsWith('<!--')) result.push(match[0].slice(0, match[0].indexOf('>') + 1));
  }
  return result;
}

function attributes(tag) {
  const result = {};
  for (const match of tag.matchAll(/\b([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    result[match[1].toLowerCase()] = decodeEntities(match[2] ?? match[3] ?? match[4]);
  }
  return result;
}

function markdownWithoutCode(text) {
  return text.replace(/^\s*(`{3,}|~{3,}).*\r?\n[\s\S]*?^\s*\1\s*$/gm, '').replace(/`[^`\n]*`/g, '');
}

function anchorsFor(filename, text) {
  const anchors = new Set();
  for (const tag of htmlTags(text)) {
    const attrs = attributes(tag);
    if (attrs.id) anchors.add(attrs.id);
    if (/^<a\b/i.test(tag) && attrs.name) anchors.add(attrs.name);
  }
  if (path.extname(filename).toLowerCase() === '.md') {
    const seen = new Map();
    for (const match of markdownWithoutCode(text).matchAll(/^#{1,6}\s+(.+?)\s*#*\s*$/gm)) {
      const base = match[1].toLowerCase().replace(/<[^>]*>/g, '').replace(/[^\p{L}\p{N}_\-\s]/gu, '').replace(/\s/g, '-');
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      anchors.add(count ? `${base}-${count}` : base);
    }
  }
  return anchors;
}

function literalLinks(filename, text) {
  const extension = path.extname(filename).toLowerCase();
  const links = [];
  if (extension === '.md') {
    const prose = markdownWithoutCode(text);
    for (const match of prose.matchAll(/!?\[[^\]\n]*\]\(\s*(?:<([^>]+)>|([^\s)]+))(?:\s+"[^"]*")?\s*\)/g)) links.push(match[1] ?? match[2]);
    for (const match of prose.matchAll(/^\s*\[[^\]]+\]:\s*(?:<([^>]+)>|(\S+))/gm)) links.push(match[1] ?? match[2]);
  }
  if (['.html', '.svg', '.md'].includes(extension)) {
    for (const tag of htmlTags(extension === '.md' ? markdownWithoutCode(text) : text)) {
      const attrs = attributes(tag);
      for (const key of ['href', 'src', 'poster', 'action']) if (attrs[key]) links.push(attrs[key]);
    }
  }
  if (extension === '.css' || extension === '.html' || extension === '.svg') {
    const css = extension === '.css' ? text : [...text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi)].map(m => m[1]).join('\n');
    for (const match of css.matchAll(/url\(\s*['"]?([^'"\s)]+)['"]?\s*\)/g)) links.push(match[1]);
  }
  return links;
}

export function checkLocalLinks(root, {storybookRoot = null} = {}) {
  root = path.resolve(root);
  const issues = [], cache = new Map();
  let checked = 0, documents = 0;
  const read = filename => {
    if (!cache.has(filename)) cache.set(filename, fs.readFileSync(filename, 'utf8'));
    return cache.get(filename);
  };
  for (const filename of filesUnder(root)) {
    if (!['.md', '.html', '.css', '.svg'].includes(path.extname(filename).toLowerCase())) continue;
    documents++;
    for (const raw of literalLinks(filename, read(filename))) {
      if (!raw || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(raw)) continue;
      const label = `${slash(path.relative(root, filename))}: ${raw}`;
      let decoded;
      try { decoded = decodeURI(raw); } catch { issues.push(`${label} (invalid URL encoding)`); continue; }
      const [address, fragment = ''] = decoded.split('#', 2);
      const pathname = address.split('?', 1)[0];
      const webRoot = storybookRoot && inside(storybookRoot, filename) ? storybookRoot : root;
      let target = pathname ? path.resolve(pathname.startsWith('/') ? webRoot : path.dirname(filename), pathname.replace(/^\//, '')) : filename;
      checked++;
      if (!exactPath(root, target)) { issues.push(`${label} (missing, wrong case, or outside root)`); continue; }
      if (fs.statSync(target).isDirectory()) {
        const entry = path.join(target, path.extname(filename) === '.md' ? 'README.md' : 'index.html');
        if (!fs.existsSync(entry) && path.extname(filename) !== '.md') { issues.push(`${label} (directory has no index.html)`); continue; }
        if (fs.existsSync(entry)) target = entry;
        else continue; // GitHub can display a directory link in Markdown.
      }
      if (fragment && ['.html', '.md', '.svg'].includes(path.extname(target).toLowerCase())) {
        let anchor;
        try { anchor = decodeURIComponent(fragment); } catch { issues.push(`${label} (invalid fragment encoding)`); continue; }
        if (!anchorsFor(target, read(target)).has(anchor)) issues.push(`${label} (missing anchor)`);
      }
    }
  }
  return {documents, checked, issues};
}

export function checkCatalog(root) {
  const catalog = JSON.parse(fs.readFileSync(path.join(root, 'catalog.json'), 'utf8'));
  const issues = [], seen = new Set();
  for (const project of catalog.packages ?? []) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug ?? '') || seen.has(project.slug)) {
      issues.push(`Invalid or duplicate catalog slug: ${project.slug}`); continue;
    }
    seen.add(project.slug);
    if (!exactPath(root, path.join(root, 'projects', project.slug, 'README.md'))) issues.push(`Catalog project has no README: ${project.slug}`);
  }
  if (!seen.size) issues.push('Catalog has no packages.');
  for (const folder of fs.readdirSync(path.join(root, 'projects'), {withFileTypes: true})) {
    if (folder.isDirectory() && !folder.name.startsWith('.') && !seen.has(folder.name)) issues.push(`Project folder is missing from catalog: ${folder.name}`);
  }
  return {packages: seen.size, issues};
}

export function checkRuntime(root, manifest, site = null) {
  root = path.resolve(root);
  if (site) site = path.resolve(site);
  const issues = [], sources = [], projects = [];
  for (const project of manifest.projects) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug)) throw new Error('Invalid runtime project slug.');
    const sourceRoot = path.join(root, 'projects', project.slug), expected = new Set(project.files);
    for (const directory of project.directories ?? []) {
      const folder = path.resolve(sourceRoot, directory.path);
      if (!exactPath(sourceRoot, folder)) { issues.push(`${project.slug}: missing runtime directory ${directory.path}`); continue; }
      const selected = filesUnder(folder).filter(file => path.extname(file) === directory.extension);
      if (!selected.length) issues.push(`${project.slug}: empty runtime directory ${directory.path}`);
      for (const file of selected) expected.add(slash(path.relative(sourceRoot, file)));
    }
    for (const relative of expected) {
      const source = path.resolve(sourceRoot, relative);
      if (!exactPath(sourceRoot, source) || !fs.statSync(source).isFile()) { issues.push(`${project.slug}/${relative}: missing runtime source`); continue; }
      sources.push(source);
      if (site) {
        const target = path.resolve(site, 'demos', project.slug, relative);
        if (!exactPath(site, target) || !fs.statSync(target).isFile()) issues.push(`${project.slug}/${relative}: missing portfolio copy`);
        else {
          // These public runtimes are UTF-8 text. Git may use CRLF in a Windows
          // checkout; the portfolio also renders the project's Markdown notes.
          let expectedText = fs.readFileSync(source, 'utf8').replace(/\r\n/g, '\n');
          if (path.extname(relative) === '.html') for (const [from, to] of Object.entries(project.portfolioLinks ?? {})) {
            expectedText = expectedText.replaceAll(`href="${from}"`, `href="${to}"`);
          }
          const actualText = fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n');
          if (expectedText !== actualText) issues.push(`${project.slug}/${relative}: portfolio content differs beyond allowed doc links / LF`);
        }
      }
    }
    if (site) {
      const targetRoot = path.join(site, 'demos', project.slug);
      if (fs.existsSync(targetRoot)) for (const file of filesUnder(targetRoot)) {
        const relative = slash(path.relative(targetRoot, file));
        if (!expected.has(relative)) issues.push(`${project.slug}/${relative}: portfolio file outside runtime manifest`);
      }
    }
    projects.push({slug: project.slug, files: expected.size});
  }
  return {projects, sources, issues};
}
