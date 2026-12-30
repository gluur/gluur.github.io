// Makes the list of images for the page /install/, from our releases on GitHub: npm run images
// A browser may not read the files of a release from another site. So the site has its own copy of the images that it writes over USB, compressed.
import { createHash, createPublicKey, verify } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { boards } from '../src/data/boards.mjs';

const COPIES = 3; // the newest versions of each device, because a site may not be larger than 1 GB
const here = (p) => new URL(`../${p}`, import.meta.url);
const key = createPublicKey(readFileSync(here('scripts/release.pub.pem')));
const headers = process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {};
async function get(url, more) {
  const r = await fetch(url, more);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}

const releases = JSON.parse(await get('https://api.github.com/repos/gluur/gluur/releases?per_page=100', { headers }));
const list = [], copies = {};
for (const r of releases.filter((x) => !x.draft)) {
  const version = r.tag_name.replace(/^v/, ''), asset = (name) => r.assets.find((a) => a.name === name);
  const own = [...new Set(boards.map((b) => b.image).filter(Boolean))].filter((image) => asset(`gluur-${image}-${version}.img`));
  if (!own.length) continue;
  const [sums, sig] = await Promise.all([`gluur-${version}.sha256`, `gluur-${version}.sha256.sig`].map((n) => get(asset(n).browser_download_url)));
  if (!verify('sha384', sums, key, sig)) throw new Error(`${version}: the signature is wrong`);
  for (const image of own) {
    const file = `gluur-${image}-${version}.img`, { size, browser_download_url: url } = asset(file);
    const sha256 = sums.toString().split('\n').map((l) => l.split(/ [ *]/)).find(([, name]) => name === file)?.[0];
    if (!sha256) throw new Error(`${file} is not in the signed list`);
    const entry = { image, version, date: r.published_at.slice(0, 10), test: r.prerelease, file, size, sha256, url };
    if (boards.some((b) => b.image === image && b.install.includes('usb')) && (copies[image] = (copies[image] ?? 0) + 1) <= COPIES) {
      const data = await get(url);
      if (createHash('sha256').update(data).digest('hex') !== sha256) throw new Error(`${file}: the checksum is wrong`);
      mkdirSync(here('static/images/'), { recursive: true });
      writeFileSync(here(`static/images/${file}.gz`), gzipSync(data, { level: 9 }));
      entry.copy = `/images/${file}.gz`;
    }
    list.push(entry);
  }
}
writeFileSync(here('src/data/images.json'), `${JSON.stringify(list, null, 2)}\n`);
console.log(`${list.length} images of ${new Set(list.map((e) => e.version)).size} versions, all signed by us`);
