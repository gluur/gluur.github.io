// Checks what the site build does not: that all device pages have the same sections, and that the text follows our rules.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { boards, features, words } from '../src/data/boards.mjs';

const SECTIONS = ['At a glance', 'Connecting', 'What works', 'Installing', 'Going back to the original system', 'Known limits', 'Sources'];
const GLANCE = ['Processor', 'HDMI input', 'Video software', 'Network', 'Power', 'Display', 'Power and reset buttons', 'Storage', 'Name in Gluur'];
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
if (wrong.length) { console.error(wrong.join('\n')); process.exit(1); }
console.log(`${boards.length} device pages have the same sections, and the text follows the rules.`);
