// SPDX-License-Identifier: BSD-3-Clause
// Talks to a RV1106 that is in its USB mode, over WebUSB. Works with anything that has the methods of a USBDevice.

export const FILTER = { vendorId: 0x2207, productId: 0x110c };
export const SECTOR = 512;
/** Sectors in one transfer: 64 KB. */
export const STEP = 128;
const PACKET = 4096;
const READY = 0x00, READ = 0x14, WRITE = 0x15, INFO = 0x1a, RESET = 0xff;

/** @param {Uint8Array} data */
export function crc16(data) {
  let crc = 0xffff;
  for (const byte of data) {
    crc ^= byte << 8;
    for (let n = 0; n < 8; n += 1) crc = ((crc << 1) ^ (crc & 0x8000 ? 0x1021 : 0)) & 0xffff;
  }
  return crc;
}

/** The two programs for the memory of the chip, with their checksum, in packets.
 * @param {Uint8Array} program */
export function packets(program) {
  // The programs are filled up to 2048 bytes, so the checksum never crosses the end of a packet.
  const size = Math.ceil(program.length / 2048) * 2048;
  const all = new Uint8Array(size + 2);
  all.set(program);
  new DataView(all.buffer).setUint16(size, crc16(all.subarray(0, size)));
  const out = [];
  for (let at = 0; at < all.length; at += PACKET) out.push(all.subarray(at, at + PACKET));
  return out;
}

/** Tells our helper which device it runs on, for its screen, and how large the image is, for its bar: the 20 bytes behind the mark.
 * @param {Uint8Array} helper @param {string} board @param {number} sectors */
export function tell(helper, board, sectors) {
  const mark = "GLUUR-USB-BOARD:", out = helper.slice();
  const text = new TextDecoder("latin1").decode(out), at = text.indexOf(mark) + mark.length;
  if (at < mark.length || text.indexOf(mark, at) >= 0 || !/^[a-z0-9-]{1,15}$/.test(board)) throw new Error("This is not our start file.");
  out.fill(0, at, at + 20);
  out.set(new TextEncoder().encode(board), at);
  new DataView(out.buffer).setUint32(at + 16, sectors, true);
  return out;
}

export class Rockusb {
  /** @param {USBDevice} device */
  constructor(device) {
    this.device = device;
    this.tag = 1;
  }

  async open() {
    const d = this.device;
    if (!d.opened) await d.open();
    if (!d.configuration) await d.selectConfiguration(1);
    const face = d.configuration.interfaces.find((i) => i.alternate.interfaceClass === 0xff && i.alternate.interfaceProtocol === 5);
    if (!face) throw new Error("This device is not in its USB mode.");
    if (!face.claimed) await d.claimInterface(face.interfaceNumber);
    const point = (way) => face.alternate.endpoints.find((e) => e.type === "bulk" && e.direction === way).endpointNumber;
    [this.input, this.output] = [point("in"), point("out")];
  }

  async close() {
    if (this.device.opened) await this.device.close().catch(() => {});
  }

  /** @param {number} which 0x471 or 0x472 @param {Uint8Array} program */
  async load(which, program) {
    for (const part of packets(program)) {
      const r = await this.device.controlTransferOut({ requestType: "vendor", recipient: "device", request: 0x0c, value: 0, index: which }, part);
      if (r.status !== "ok" || r.bytesWritten !== part.length) throw new Error("The PicoKVM did not take the start file.");
    }
  }

  async out(data) {
    const r = await this.device.transferOut(this.output, data);
    if (r.status !== "ok" || r.bytesWritten !== data.length) throw new Error("The connection stopped while sending.");
  }

  async in(size) {
    const all = new Uint8Array(size);
    for (let at = 0; at < size;) {
      const r = await this.device.transferIn(this.input, size - at);
      if (r.status !== "ok" || !r.data.byteLength) throw new Error("The connection stopped while reading.");
      all.set(new Uint8Array(r.data.buffer, r.data.byteOffset, r.data.byteLength), at);
      at += r.data.byteLength;
    }
    return all;
  }

  /** @param {number} code @param {{ sector?: number, count?: number, size?: number, data?: Uint8Array, exact?: boolean }} more */
  async command(code, { sector = 0, count = 0, size = 0, data, exact = true } = {}) {
    const tag = this.tag++;
    const block = new DataView(new ArrayBuffer(31));
    block.setUint32(0, 0x43425355, true);
    block.setUint32(4, tag, true);
    block.setUint32(8, data ? data.length : size, true);
    block.setUint8(12, data || code === RESET ? 0 : 0x80);
    block.setUint8(14, code === READ || code === WRITE ? 10 : 6);
    block.setUint8(15, code);
    block.setUint32(17, sector);
    block.setUint16(22, count);
    await this.out(new Uint8Array(block.buffer));
    let got;
    if (data) await this.out(data);
    else if (size) {
      if (exact) got = await this.in(size);
      else {
        const r = await this.device.transferIn(this.input, SECTOR);
        got = new Uint8Array(r.data.buffer, r.data.byteOffset, r.data.byteLength);
      }
    }
    const end = new DataView((await this.in(13)).buffer);
    if (end.getUint32(0, true) !== 0x53425355 || end.getUint32(4, true) !== tag) throw new Error("The PicoKVM gave an answer to something else.");
    if (end.getUint8(12) !== 0) throw new Error(code === WRITE ? "The PicoKVM could not write." : "The PicoKVM refused.");
    return got;
  }

  ready() { return this.command(READY); }
  /** @returns {Promise<number>} the size of the storage in sectors */
  async sectors() {
    const info = await this.command(INFO, { size: 11, exact: false });
    return new DataView(info.buffer, info.byteOffset).getUint32(0, true);
  }
  read(sector, count) { return this.command(READ, { sector, count, size: count * SECTOR }); }
  write(sector, data) { return this.command(WRITE, { sector, count: data.length / SECTOR, data }); }
  restart() { return this.command(RESET); }
}

/** Only an image for this chip: a partition table, and the first program where the chip looks for it.
 * @param {Blob} file */
export async function whyNot(file) {
  if (file.name.endsWith(".gz") || file.name.endsWith(".xz") || file.name.endsWith(".zip")) return "Unpack this file first.";
  if (file.size % SECTOR || file.size < 64 << 20) return "This is not a complete image.";
  const start = new Uint8Array(await file.slice(0, 66 * SECTOR).arrayBuffer());
  const word = String.fromCharCode(...start.subarray(64 * SECTOR, 64 * SECTOR + 4));
  if (start[510] !== 0x55 || start[511] !== 0xaa || word !== "RKNS") return "This is not an image for the PicoKVM.";
  return "";
}

/** Writes the file from sector 0 on, or compares it.
 * @param {Rockusb} usb @param {Blob} file @param {"write" | "compare"} what @param {(part: number) => void} show */
export async function go(usb, file, what, show) {
  const bytes = STEP * SECTOR, ahead = 4 << 20;
  for (let from = 0; from < file.size; from += ahead) {
    const piece = new Uint8Array(await file.slice(from, from + ahead).arrayBuffer());
    for (let at = 0; at < piece.length; at += bytes) {
      const part = piece.subarray(at, at + bytes), sector = (from + at) / SECTOR;
      if (what === "write") await usb.write(sector, part);
      else {
        const got = await usb.read(sector, part.length / SECTOR);
        for (let n = 0; n < part.length; n += 1) if (got[n] !== part[n]) throw new Error(`What is on the PicoKVM is not the image (sector ${sector}).`);
      }
      show((from + at + part.length) / file.size);
    }
  }
}
