// node --test src/components/os.test.mjs: which system the page guesses
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const source = readFileSync(new URL('./os.js', import.meta.url), 'utf8').match(/export function guess[\s\S]*?\n}/)[0];
const { guess } = await import(`data:text/javascript,${encodeURIComponent(source)}`);
test('guess', () => {
  for (const [platform, userAgent, os] of [
    ['macOS', '', 'macos'], ['MacIntel', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 'macos'],
    ['Windows', '', 'windows'], ['Win32', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'windows'],
    ['Linux', '', 'linux'], ['Linux x86_64', 'Mozilla/5.0 (X11; Linux x86_64)', 'linux'],
    ['Linux armv81', 'Mozilla/5.0 (Linux; Android 14)', null], ['iPhone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', null],
  ]) assert.equal(guess({ platform, userAgent }), os, platform);
});
