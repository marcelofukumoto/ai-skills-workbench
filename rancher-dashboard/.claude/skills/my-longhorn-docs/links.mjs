#!/usr/bin/env node
// Checks the internal links, anchors and images of changed longhorn/website pages, from the checkout, before anything
// is pushed. The site's own check (`make preview-build` runs htmltest with `|| true`) never fails the Deploy Preview,
// so a broken link merges unless someone looks for it.
//
//   node links.mjs content/docs/1.14.0/a/b.md [...]      (from the root of a longhorn/website checkout)
//
// Hugo serves content/docs/1.14.0/a/b.md at /docs/1.14.0/a/b/ and content/docs/1.14.0/a/_index.md at /docs/1.14.0/a/,
// and a relative link resolves against that URL, not against the file. Heading anchors are goldmark's GitHub style:
// lower case, punctuation dropped, spaces to dashes, a repeat numbered -1, -2. Exits 1 when a link is broken.
import fs from 'node:fs';
import path from 'node:path';

const HOST = 'https://site.invalid';

function urlOf(file) {
  const rel = path.relative('content', file).split(path.sep).join('/');
  const page = rel.replace(/\.md$/, '').replace(/(^|\/)(_index|index)$/, '');

  return `/${ page }${ page ? '/' : '' }`;
}

// Every page by the URL Hugo serves it at, which it writes in lower case.
const PAGES = new Map();

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.name.endsWith('.md')) {
      PAGES.set(urlOf(full).toLowerCase(), full);
    }
  }
}

function fileOf(urlPath) {
  const clean = decodeURIComponent(urlPath).replace(/\/+$/, '');

  return PAGES.get(`${ clean }/`.toLowerCase()) || '';
}

// Fenced blocks go, from the fence to the next fence of the same kind at any indentation; inline code goes too unless
// `inline` keeps it (a heading's code is part of its anchor).
function withoutCode(text, inline = false) {
  const fenced = text.replace(/^[ \t]*(```|~~~)[^\n]*\n[\s\S]*?^[ \t]*\1[ \t]*$/gm, '');

  return inline ? fenced : fenced.replace(/`[^`\n]*`/g, '');
}

function anchorsOf(file) {
  const seen = new Map();
  const out = new Set();

  for (const line of withoutCode(fs.readFileSync(file, 'utf8'), true).split('\n')) {
    const heading = /^#{1,6}\s+(.*?)\s*#*\s*$/.exec(line);

    if (heading) {
      const explicit = /\{#([^}]+)\}\s*$/.exec(heading[1]);
      // As longhorn.io renders them: emphasis ends its part of the anchor at its first code span, and the text is trimmed
      // before the punctuation goes (`### Provisioner *(field: \`provisioner\`)*` is #provisioner-field, `### Threshold (%)`
      // is #threshold-).
      const text = heading[1].replace(/\{#[^}]+\}\s*$/, '').replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/\*+([^*]*)\*+/g, (em, inner) => inner.replace(/`[\s\S]*$/, '')).replace(/`/g, '').trim();
      const base = explicit ? explicit[1] : text.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
      const n = seen.get(base) || 0;

      seen.set(base, n + 1);
      out.add(n ? `${ base }-${ n }` : base);
    }
    for (const m of line.matchAll(/<a\s+(?:name|id)="([^"]+)"/g)) {
      out.add(m[1]);
    }
  }

  return out;
}

function linksOf(text) {
  const body = withoutCode(text);
  const links = [...body.matchAll(/!?\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)].map((m) => m[1]);
  const figures = [...body.matchAll(/\{\{<\s*figure\s+[^>]*src="([^"]+)"/g)].map((m) => m[1]);

  return [...links, ...figures];
}

const problems = [];
const files = process.argv.slice(2).filter((f) => f.endsWith('.md'));

if (!fs.existsSync('content') || !fs.existsSync('static')) {
  console.error('Run this from the root of a longhorn/website checkout.');
  process.exit(2);
}
walk('content');
for (const file of files) {
  const page = urlOf(file);
  const version = /^\/docs\/([^/]+)\//.exec(page)?.[1];

  for (const target of linksOf(fs.readFileSync(file, 'utf8'))) {
    if (/^(https?:|mailto:|\{\{)/.test(target)) {
      continue;
    }
    const url = new URL(target, `${ HOST }${ page }`);
    const where = `${ file }: ${ target }`;

    if (/\.md$/.test(url.pathname)) {
      problems.push(`${ where }: Hugo serves no .md path; link the page without .md`);
      continue;
    }
    if (url.pathname.startsWith('/img/') || /\.(png|jpe?g|gif|svg|webp)$/i.test(url.pathname)) {
      if (!fs.existsSync(`static${ decodeURIComponent(url.pathname) }`)) {
        problems.push(`${ where }: no static${ url.pathname }`);
      }
      continue;
    }
    const to = url.pathname === page ? file : fileOf(url.pathname);

    if (!to) {
      problems.push(`${ where }: resolves to ${ url.pathname }, which no page serves`);
      continue;
    }
    if (url.hash && !anchorsOf(to).has(decodeURIComponent(url.hash.slice(1)))) {
      problems.push(`${ where }: ${ to } has no heading for ${ url.hash }`);
    }
    const toVersion = /^\/docs\/([^/]+)\//.exec(url.pathname)?.[1];

    if (version && toVersion && toVersion !== version) {
      console.log(`note: ${ where }: points at version ${ toVersion } from a ${ version } page`);
    }
  }
}
for (const p of problems) {
  console.log(p);
}
console.log(`${ files.length } page(s), ${ problems.length } broken link(s)`);
process.exit(problems.length ? 1 : 0);
