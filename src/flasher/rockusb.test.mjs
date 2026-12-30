// SPDX-License-Identifier: BSD-3-Clause
// node --test test.mjs: the USB part against a simulated chip, which checks each byte that it gets.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Rockusb, SECTOR, crc16, go, packets, tell, whyNot } from "./rockusb.js";

class Chip {
  constructor(size, { damage = -1, fail = -1, short = false } = {}) {
    Object.assign(this, { opened: false, configuration: null, disk: new Uint8Array(size), loads: {}, answers: [], writes: 0, damage, fail, short, wait: null });
  }
  async open() { this.opened = true; }
  async close() { this.opened = false; }
  async selectConfiguration() {
    const endpoints = [{ type: "bulk", direction: "in", endpointNumber: 1 }, { type: "bulk", direction: "out", endpointNumber: 2 }];
    this.configuration = { interfaces: [{ interfaceNumber: 0, claimed: false, alternate: { interfaceClass: 255, interfaceSubclass: 6, interfaceProtocol: 5, endpoints } }] };
  }
  async claimInterface() { this.configuration.interfaces[0].claimed = true; }
  async controlTransferOut(setup, data) {
    assert.deepEqual([setup.requestType, setup.recipient, setup.request, setup.value], ["vendor", "device", 12, 0]);
    assert.ok(data.length <= 4096);
    (this.loads[setup.index] ??= []).push(...data);
    return { status: "ok", bytesWritten: data.length };
  }
  end(tag, status) {
    const v = new DataView(new ArrayBuffer(13));
    v.setUint32(0, 0x53425355, true); v.setUint32(4, tag, true); v.setUint8(12, status);
    this.answers.push(new Uint8Array(v.buffer));
  }
  async transferOut(point, data) {
    assert.equal(point, 2);
    if (this.wait) {
      const { sector, tag } = this.wait; this.wait = null;
      const bad = this.writes++ === this.fail;
      if (!bad) this.disk.set(data, sector * SECTOR);
      if (this.damage >= 0) this.disk[this.damage] ^= 1;
      this.end(tag, bad ? 1 : 0);
      return { status: "ok", bytesWritten: data.length };
    }
    assert.equal(data.length, 31);
    const v = new DataView(data.buffer, data.byteOffset);
    assert.equal(v.getUint32(0, true), 0x43425355);
    const tag = v.getUint32(4, true), size = v.getUint32(8, true), code = v.getUint8(15), sector = v.getUint32(17), count = v.getUint16(22);
    if (code === 0x15) { assert.equal(size, count * SECTOR); this.wait = { sector, tag }; }
    else {
      if (code === 0x14) this.answers.push(this.disk.slice(sector * SECTOR, (sector + count) * SECTOR));
      if (code === 0x1a) { const i = new DataView(new ArrayBuffer(11)); i.setUint32(0, this.disk.length / SECTOR, true); this.answers.push(new Uint8Array(i.buffer)); }
      if (code === 0xff) this.restarted = true;
      this.end(tag, 0);
    }
    return { status: "ok", bytesWritten: 31 };
  }
  async transferIn(point, size) {
    assert.equal(point, 1);
    let next = this.answers.shift();
    const most = this.short ? Math.min(size, 1000) : size;
    if (next.length > most) { this.answers.unshift(next.slice(most)); next = next.slice(0, most); }
    return { status: "ok", data: new DataView(next.buffer, next.byteOffset, next.length) };
  }
}
const image = (size, name = "gluur-picokvm-1.img") => {
  const b = new Uint8Array(size);
  for (let i = 0; i < size; i += 7) b[i] = i * 31 + (i >> 9);
  b[510] = 0x55; b[511] = 0xaa; b.set(new TextEncoder().encode("RKNS"), 64 * SECTOR);
  return new File([b], name);
};
const connected = async (chip) => { const u = new Rockusb(chip); await u.open(); return u; };

test("checksum: the known value of CRC-16/CCITT-FALSE", () => assert.equal(crc16(new TextEncoder().encode("123456789")), 0x29b1));
test("the start file is filled up, and its checksum fits", async () => {
  for (const n of [22148, 57348, 4096, 2048, 4095]) {
    const p = packets(new Uint8Array(n).fill(7)), all = p.reduce((s, x) => s + x.length, 0);
    assert.equal((all - 2) % 2048, 0);
    assert.equal(crc16(Uint8Array.from(p.flatMap((x) => [...x]))), 0);
  }
  const chip = new Chip(0), u = await connected(chip);
  await u.load(0x471, new Uint8Array(22148)); assert.equal(chip.loads[0x471].length, 22530);
});
test("write, compare and restart, also with short answers", async () => {
  for (const short of [false, true]) {
    const file = image((64 << 20) + 5 * SECTOR), chip = new Chip(80 << 20, { short }), u = await connected(chip);
    await u.ready(); assert.equal(await u.sectors(), (80 << 20) / SECTOR);
    let last = 0; await go(u, file, "write", (p) => { assert.ok(p > last); last = p; }); assert.equal(last, 1);
    await go(u, file, "compare", () => {});
    assert.deepEqual(Buffer.from(chip.disk.subarray(0, file.size)), Buffer.from(await file.arrayBuffer()));
    assert.ok(chip.disk.subarray(file.size).every((x) => x === 0));
    await u.restart(); assert.ok(chip.restarted);
  }
});
test("a wrong byte is found, and a failed write stops at once", async () => {
  const file = image(64 << 20);
  let chip = new Chip(70 << 20), u = await connected(chip);
  await go(u, file, "write", () => {}); chip.disk[40 << 20] ^= 1;
  await assert.rejects(go(u, file, "compare", () => {}), /not the image \(sector 81920\)/);
  chip = new Chip(70 << 20, { fail: 3 }); u = await connected(chip);
  await assert.rejects(go(u, file, "write", () => {}), /could not write/); assert.equal(chip.writes, 4);
});
test("only an image for this chip", async () => {
  assert.equal(await whyNot(image(64 << 20)), "");
  assert.match(await whyNot(image(64 << 20, "x.img.gz")), /Unpack/);
  assert.match(await whyNot(image(1 << 20)), /complete/);
  assert.match(await whyNot(new File([new Uint8Array(64 << 20)], "a.img")), /not an image for/);
});

test("our helper gets the name of the device and the size of the image", () => {
  const mark = new TextEncoder().encode("GLUUR-USB-BOARD:"), helper = new Uint8Array(200);
  helper.set(mark, 64);
  const out = tell(helper, "picokvm", 0x0a1800);
  assert.equal(new TextDecoder().decode(out.subarray(80, 87)), "picokvm");
  assert.deepEqual([...out.subarray(87, 100)], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0x18, 0x0a, 0]);
  assert.ok(helper.subarray(80).every((b) => b === 0));
  assert.throws(() => tell(new Uint8Array(200), "picokvm", 1));
  assert.throws(() => tell(helper, "a name that is too long", 1));
  helper.set(mark, 120);
  assert.throws(() => tell(helper, "picokvm", 1));
});
