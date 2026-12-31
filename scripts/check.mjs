// Checks what the site build does not: that all device pages have the same sections, and that the text follows our rules.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { boards, features, makers, words } from '../src/data/boards.mjs';

const SECTIONS = ['At a glance', 'Connecting', 'What works', 'Installing', 'Going back to the original system', 'Known limits', 'Sources'];
const GLANCE = ['Processor', 'HDMI input', 'Video software', 'Network', 'Power', 'Screen on the device', 'Power and reset buttons', 'Storage', 'Name in Gluur'];
const wrong = [];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const bare = (s) => s.replace(/```[\s\S]*?```/g, '').replace(/^---[\s\S]*?\n---/, '');

for (const b of boards) {
  const file = `docs/hardware/${b.slug}.mdx`;
  if (!existsSync(file)) { wrong.push(`${file} is missing`); continue; }
  const text = readFileSync(file, 'utf8');
  const got = [...bare(text).matchAll(/^## (.+)$/gm)].map((m) => m[1]);
  if (!same(got, SECTIONS)) wrong.push(`${file}: the sections are ${got.join(', ')}`);
  const rows = [...text.split('## At a glance')[1].split('\n## ')[0].matchAll(/^\| ([^|]+?) \|/gm)].map((m) => m[1]).filter((r) => r !== 'Part');
  if (!same(rows, GLANCE)) wrong.push(`${file}: the first table has ${rows.join(', ')}`);
  if (!same(Object.keys(b.can), Object.keys(features))) wrong.push(`${b.slug}: the features in boards.mjs are not complete or not in order`);
  if (!makers.includes(b.maker)) wrong.push(`${b.slug}: unknown maker`);
  if (!Array.isArray(b.install) || b.install.some((w) => !['card', 'usb', 'package'].includes(w))) wrong.push(`${b.slug}: boards.mjs does not say how to install Gluur`);
  for (const [f, [state]] of Object.entries(b.can)) if (!words[state]) wrong.push(`${b.slug}: ${f} has an unknown state`);
  if (!text.includes(`<WhatWorks board="${b.slug}"`) || !text.includes(`<Drawing name="${b.slug}"`)) wrong.push(`${file}: the list of features or the drawing is of another device`);
  for (const s of ['', '-small']) if (!existsSync(`static/img/hardware/${b.slug}${s}.svg`)) wrong.push(`${b.slug}${s}.svg is missing`);
}
for (const f of readdirSync('docs/hardware')) if (f !== 'index.mdx' && !boards.some((b) => `${b.slug}.mdx` === f)) wrong.push(`${f} is not in boards.mjs`);

for (const f of readdirSync('docs', { recursive: true }).filter((n) => n.endsWith('.mdx'))) {
  const text = readFileSync(`docs/${f}`, 'utf8');
  if (!f.includes('_parts') && !/^description: .{20,160}$/m.test(text)) wrong.push(`docs/${f}: the description is missing, or too short or long`);
  bare(text).split('\n').forEach((line, i) => {
    if (/[–—]/.test(line)) wrong.push(`docs/${f}: a dash as a connector: ${line.trim()}`);
    if (/\b(simply|just|basically|easily|please)\b/i.test(line)) wrong.push(`docs/${f}: a filler word: ${line.trim()}`);
    if (/\b(10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+)\b/.test(line)) wrong.push(`docs/${f}: a private address: ${line.trim()}`);
  });
}
// The list of updates. Devices read it, so it must keep its form: see `notes/system-updates.md` of the server.
const updates = readFileSync('static/updates.json', 'utf8');
const { format, releases } = JSON.parse(updates);
if (format !== 1 || !Array.isArray(releases) || releases.length > 200 || updates.length > 65536) wrong.push('updates.json: not format 1, or too long');
const VERSION = /^(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})(-[0-9A-Za-z-]+(\.[0-9A-Za-z-]+)*)?$/;
const seen = new Set();
for (const r of releases ?? []) {
  const bad = (what) => wrong.push(`updates.json: ${r.version}: ${what}`);
  if (!VERSION.test(r.version)) bad('not a version');
  for (const what of [r.file?.name, ...(r.boards ?? []).map((b) => `${r.kind} ${r.version} ${b}`)]) {
    if (seen.has(what)) bad(`${what} is there twice`);
    seen.add(what);
  }
  if (!['system', 'server'].includes(r.kind)) bad('unknown kind');
  if (r.kind === 'system' && !VERSION.test(r.server)) bad('a system needs the version of its server');
  if (!r.boards?.length || !r.boards.every((b) => boards.some((x) => x.slug === b))) bad('unknown device');
  if (!/^\d{4}-\d\d-\d\d$/.test(r.date)) bad('no date');
  if (!/^[\w.+-]+\.update$/.test(r.file?.name) || !(r.file.size > 0) || !/^[0-9a-f]{64}$/.test(r.file.sha256)) bad('the file needs a name, a size and a SHA-256');
}
if (wrong.length) { console.error(wrong.join('\n')); process.exit(1); }
console.log(`${boards.length} device pages have the same sections, and the text follows the rules.`);
