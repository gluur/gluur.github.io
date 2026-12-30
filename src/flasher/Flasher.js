// SPDX-License-Identifier: BSD-3-Clause
// Installs Gluur over USB on a device with a RV1106, from the browser.
import React, { useEffect, useRef, useState } from 'react';
import Link from '@docusaurus/Link';
import CodeBlock from '@theme/CodeBlock';
import { On } from '@site/src/components/os';
import { FILTER, Rockusb, SECTOR, go, whyNot } from './rockusb.js';

// The two programs that the chip takes into its memory for the connection. Nothing of them stays on the device.
const START = [
  [0x471, 'rv1106_ddr_924MHz_v1.16.bin', 'edd25584df4b84c692b054528fd277db34ac64337676defcad84461e720fe276'],
  [0x472, 'rv1106_usbplug_v1.09.bin', 'd427508fa445285a8ce96071a68244f08e42db8ea370dfa62a3319a127ba33ef'],
];
const PLACE = 'https://raw.githubusercontent.com/gluur/gluur/main/firmware/rv1106/';
const wait = (ms) => new Promise((then) => setTimeout(then, ms));
const AGAIN = 'Unplug the device, hold BOOT, plug it in again, and start over.';

const limit = (work, ms, text) => Promise.race([work, wait(ms).then(() => { throw new Error(text); })]);

async function startFiles() {
  const from = window.location.hostname === 'localhost' ? '/flasher-test/' : PLACE;
  return Promise.all(START.map(async ([which, name, sum]) => {
    const r = await fetch(from + name).catch(() => null);
    if (!r?.ok) throw new Error(`${name} could not be downloaded.`);
    const data = await r.arrayBuffer();
    const got = [...new Uint8Array(await crypto.subtle.digest('SHA-256', data))].map((b) => b.toString(16).padStart(2, '0')).join('');
    if (got !== sum) throw new Error(`${name} is not the file that we expected.`);
    return [which, new Uint8Array(data)];
  }));
}

/** The chip leaves for a moment when it starts the helper. The browser may then want the user to select it once more. */
async function comesBack(gone) {
  for (let n = 0; n < 12; n += 1) {
    await wait(500);
    const [device] = (await navigator.usb.getDevices()).filter((d) => d.vendorId === FILTER.vendorId && d.productId === FILTER.productId);
    if (device && device !== gone) return device;
  }
  return null;
}

export default function Flasher({ name }) {
  const [able, setAble] = useState(true);
  const [file, setFile] = useState(null);
  const [wrong, setWrong] = useState('');
  // start, loading, select (once more), found, writing, comparing, done
  const [stage, setStage] = useState('start');
  const [size, setSize] = useState(0);
  const [sure, setSure] = useState(false);
  const [part, setPart] = useState(0);
  const usb = useRef(null);

  useEffect(() => { setAble('usb' in navigator); }, []);
  const busy = stage === 'writing' || stage === 'comparing';
  useEffect(() => {
    if (!busy) return undefined;
    const ask = (e) => e.preventDefault();
    window.addEventListener('beforeunload', ask);
    let lock;
    navigator.wakeLock?.request('screen').then((l) => { lock = l; }, () => {});
    return () => { window.removeEventListener('beforeunload', ask); lock?.release(); };
  }, [busy]);
  useEffect(() => () => { usb.current?.close(); }, []);

  const failed = (e) => { usb.current?.close(); usb.current = null; setSure(false); setStage('start'); setWrong(`${e.message} ${AGAIN}`); };

  async function choose(e) {
    const f = e.target.files[0];
    setFile(null); setWrong('');
    if (!f) return;
    const why = await whyNot(f);
    if (why) setWrong(why); else setFile(f);
  }

  async function look(device) {
    const u = new Rockusb(device);
    usb.current = u;
    await u.open();
    await limit(u.ready(), 4000, 'The device does not answer.');
    const sectors = await limit(u.sectors(), 4000, 'The device does not answer.');
    if (sectors * SECTOR < file.size) throw new Error('The storage of this device is too small for the image.');
    setSize(sectors * SECTOR); setStage('found');
  }

  async function select(first) {
    let device;
    setWrong('');
    try { device = await navigator.usb.requestDevice({ filters: [FILTER] }); } catch { return setWrong('No device was selected. If the list was empty, the device is not in its USB mode.'); }
    try {
      if (!first) return await look(device);
      setStage('loading');
      const u = new Rockusb(device);
      usb.current = u;
      const files = await startFiles();
      await u.open();
      for (const [which, program] of files) { await limit(u.load(which, program), 8000, 'The device did not take the start file.'); await wait(100); }
      await wait(300);
      await u.close();
      const back = await comesBack(device);
      if (back) await look(back); else setStage('select');
    } catch (e) { failed(e); }
    return undefined;
  }

  async function install() {
    setWrong(''); setPart(0);
    try {
      let last = 0;
      const show = (p) => { if (p - last > 0.005 || p === 1) { last = p; setPart(p); } };
      setStage('writing'); await go(usb.current, file, 'write', show);
      last = 0; setPart(0);
      setStage('comparing'); await go(usb.current, file, 'compare', show);
      await usb.current.restart().catch(() => {});
      await usb.current.close();
      setStage('done');
    } catch (e) { failed(e); }
  }

  if (!able) return <div className="alert alert--warning"><p>This browser cannot reach USB devices. Open this page in Chrome or Edge, on a computer.</p></div>;
  if (stage === 'done') return (
    <div className="alert alert--success" role="status">
      <h3>Gluur is installed</h3>
      <p>The {name} now holds exactly this image, and it restarts.</p>
      <ol>
        <li>Unplug it from this computer. Leave the memory card out.</li>
        <li>Connect the network cable, the HDMI cable, and the USB cable of the computer that you want to control.</li>
        <li>Wait about half a minute. Its screen shows an address and a QR code. Open that address, and <Link to="/docs/getting-started/setting-up/">set it up</Link>.</li>
      </ol>
      <p>Do this soon: the first visitor of its page becomes the administrator.</p>
    </div>
  );
  return (
    <ol className="flasher">
      <li>
        <h3>Choose the image</h3>
        <p><input type="file" accept=".img" aria-label="Image" onChange={choose} disabled={stage !== 'start'} /></p>
        {file && <p role="status">{file.name}, {Math.round(file.size / 1e6)} MB</p>}
      </li>
      <li>
        <h3>Connect the {name}</h3>
        <On is="windows">
          <p>Windows needs a driver before a browser can reach the device. Do the steps below up to the list of the browser. If the device is not in the list, open <a href="https://zadig.akeo.ie/">Zadig</a>, select the device with the USB ID 2207 110C, choose WinUSB, and select Install Driver. We did not try this yet.</p>
        </On>
        <On is="linux">
          <p>Linux lets a browser reach the device only with a rule. Run this once. We did not try this yet:</p>
          <CodeBlock language="bash">{`echo 'SUBSYSTEM=="usb", ATTR{idVendor}=="2207", ATTR{idProduct}=="110c", TAG+="uaccess"' | sudo tee /etc/udev/rules.d/70-gluur-usb.rules\nsudo udevadm control --reload`}</CodeBlock>
        </On>
        <ol>
          <li>Unplug all cables from it, and take the memory card out.</li>
          <li>Hold the button BOOT. Keep holding it, and connect its USB port to this computer. The cable must carry data: some only charge.</li>
          <li>Let go after three seconds. Its screen stays dark.<On is="macos"> If macOS asks to allow the accessory, select Allow.</On></li>
          <li>Select the button below, and then the device in the list of the browser. Its name can be missing there: look for 2207 or Rockchip.</li>
        </ol>
        {stage === 'select' ? (
          <p role="status">It is ready. The browser wants you to select it once more. <button type="button" className="button button--primary" onClick={() => select(false)}>Select it again</button></p>
        ) : ['start', 'loading'].includes(stage) && (
          <p><button type="button" className="button button--primary" disabled={!file || stage === 'loading'} onClick={() => select(true)}>{stage === 'loading' ? 'Connecting\u2026' : 'Select the device'}</button></p>
        )}
        {size > 0 && !['start', 'loading', 'select'].includes(stage) && <p role="status">Connected. Its storage has {(size / 1e9).toFixed(1)} GB.</p>}
      </li>
      <li>
        <h3>Install</h3>
        <p>This erases everything on the {name}, including the original system. It takes about two minutes.</p>
        {stage === 'found' && <p><label><input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} /> Erase it and install {file.name}</label></p>}
        {busy
          ? <p role="status"><progress max="1" value={part} aria-label="Progress" /> {stage === 'writing' ? 'Writing' : 'Checking'}: {Math.floor(part * 100)} %. Leave it connected.</p>
          : <p><button type="button" className="button button--primary" disabled={stage !== 'found' || !sure} onClick={install}>Install Gluur</button></p>}
      </li>
      {wrong && <li className="flasher__wrong"><div className="alert alert--danger" role="alert">{wrong}</div></li>}
    </ol>
  );
}
