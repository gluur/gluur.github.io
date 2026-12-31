// SPDX-License-Identifier: BSD-3-Clause
// Installs Gluur over USB on a device with a RV1106, from the browser.
import React, { useEffect, useRef, useState } from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import CodeBlock from '@theme/CodeBlock';
import { OnThis } from '@site/src/components/os';
import { Buttons, Flow, Peek, Step, Trouble, useImages, Version } from './Flow';
import { BootScene } from './scenes';
import { FILTER, Rockusb, SECTOR, go, tell, whyNot } from './rockusb.js';

// The two programs that the chip takes into its memory for the connection: Rockchip's memory file, and our helper. Nothing of them stays on the device.
const START = [
  [0x471, 'rv1106_ddr_924MHz_v1.16.bin', 'edd25584df4b84c692b054528fd277db34ac64337676defcad84461e720fe276'],
  [0x472, 'gluur-usb.bin', 'c46c4bdc2999612a864e10b8123a3ca70d5ef21bdca5b94f837a01c6a23ab0e7'],
];
const PLACE = 'https://raw.githubusercontent.com/gluur/gluur/main/firmware/rv1106/';
const wait = (ms) => new Promise((then) => setTimeout(then, ms));
const DO = ['Unplug all cables, and take the memory card out.', 'Hold the button BOOT, and connect USB to this computer.', 'Count to three, and let go. Its screen is still dark.'];

const limit = (work, ms, text) => Promise.race([work, wait(ms).then(() => { throw new Error(text); })]);

const sum = async (data) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', data))].map((b) => b.toString(16).padStart(2, '0')).join('');

/** Gets the compressed copy of an image from our site, and checks that it is the signed one. */
async function getImage({ copy, file, sha256 }, show) {
  const r = await fetch(copy).catch(() => null);
  if (!r?.ok) throw new Error('The download did not work. Try it again.');
  const all = Number(r.headers.get('content-length')), parts = [];
  let have = 0;
  for (const reader = r.body.getReader(); ;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value); have += value.length;
    if (all) show(Math.min(1, have / all));
  }
  const data = await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer().catch(() => null);
  if (!data || await sum(data) !== sha256) throw new Error('The download is damaged. Try it again.');
  return new File([data], file);
}

async function startFiles(note) {
  const from = window.location.hostname === 'localhost' ? '/flasher-test/' : PLACE;
  return Promise.all(START.map(async ([which, name, expected]) => {
    const r = await fetch(from + name).catch(() => null);
    if (!r?.ok) throw new Error(`${name} could not be downloaded.`);
    const data = await r.arrayBuffer();
    if (await sum(data) !== expected) throw new Error(`${name} is not the file that we expected.`);
    note(`${name}: ${data.byteLength} bytes, SHA-256 correct`);
    return [which, new Uint8Array(data)];
  }));
}

/** The chip leaves for a moment when it starts the helper. The browser may then want the user to select it once more. */
async function comesBack(gone) {
  for (let n = 0; n < 4; n += 1) {
    await wait(500);
    const [device] = (await navigator.usb.getDevices()).filter((d) => d.vendorId === FILTER.vendorId && d.productId === FILTER.productId);
    if (device && device !== gone) return device;
  }
  return null;
}

// The first name comes from the chip, so we cannot change it. The second one is ours.
const InList = ({ name }) => <p>In the list of your browser it is called: <span className="inlist">{name}</span></p>;

function Log({ lines }) {
  const [copied, setCopied] = useState(false), box = useRef(null);
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; setCopied(false); }, [lines]);
  const text = lines.join('\n');
  return (
    <details className="log">
      <summary>Log</summary>
      <pre ref={box} tabIndex={0} aria-label="Log">{text || 'Nothing happened yet.'}</pre>
      <button type="button" className="button button--quiet" disabled={!text} onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true), () => {})}>{copied ? 'Copied' : 'Copy the log'}</button>
    </details>
  );
}

// `onMethod` goes back to the choice between the methods, if the device has more than one.
export default function Flasher({ board, onMethod }) {
  const { name } = board, list = useImages(board);
  const [chosen, setChosen] = useState(0);
  const [own, setOwn] = useState(null);
  const [getting, setGetting] = useState(null);
  const [able, setAble] = useState(true);
  const [file, setFile] = useState(null);
  const [bad, setBad] = useState('');
  const [wrong, setWrong] = useState('');
  // image, connect, loading, select (once more), found, writing, comparing, done
  const [stage, setStage] = useState('image');
  const [size, setSize] = useState(0);
  const [sure, setSure] = useState(false);
  const [verify, setVerify] = useState(true);
  const [part, setPart] = useState(0);
  const [left, setLeft] = useState('');
  const [beat, setBeat] = useState(0);
  const [play, setPlay] = useState(true);
  const usb = useRef(null);
  const [lines, setLines] = useState([]);
  const note = (s) => setLines((l) => [...l, `${new Date().toLocaleTimeString('en-GB')}  ${s}`]);
  const small = useBaseUrl(`/img/hardware/${board.slug}-small.svg`), wiring = useBaseUrl(`/img/hardware/${board.slug}.svg`);

  useEffect(() => { setAble('usb' in navigator); }, []);
  const busy = stage === 'writing' || stage === 'comparing';
  useEffect(() => {
    if (!busy) return undefined;
    const ask = (e) => e.preventDefault();
    window.addEventListener('beforeunload', ask);
    let lock, over = false;
    navigator.wakeLock?.request('screen').then((l) => { if (over) l.release(); else lock = l; }, () => {});
    return () => { over = true; window.removeEventListener('beforeunload', ask); lock?.release(); };
  }, [busy]);
  useEffect(() => () => { usb.current?.close(); }, []);
  // The picture shows the three movements in turn, until somebody selects one.
  useEffect(() => {
    if (stage !== 'connect' || !play || matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setInterval(() => setBeat((b) => (b + 1) % 3), 3500);
    return () => clearInterval(timer);
  }, [stage, play]);

  const failed = (e) => { note(`Error: ${e.message}`); usb.current?.close(); usb.current = null; setSure(false); setBeat(0); setPlay(true); setStage('connect'); setWrong(e.message); };

  const connect = () => { setWrong(''); setBeat(0); setPlay(true); setStage('connect'); };
  async function next() {
    if (own) { note(`Own image: ${own.name}, ${own.size} bytes. It has no signature of ours.`); setFile(own); connect(); return; }
    const image = list[chosen];
    if (file?.name !== image.file) {
      setBad(''); setGetting(0);
      note(`Downloading ${image.file}`);
      try {
        setFile(await getImage(image, (p) => setGetting(Math.floor(p * 100))));
        note(`Image: ${image.size} bytes, SHA-256 ${image.sha256}, correct`);
      } catch (e) { note(`Error: ${e.message}`); setBad(e.message); return; } finally { setGetting(null); }
    }
    connect();
  }
  async function chooseOwn(f) {
    setBad(''); setOwn(null); setFile(null);
    if (!f) return;
    const why = await whyNot(f);
    if (why) setBad(why); else setOwn(f);
  }

  async function look(device) {
    const u = new Rockusb(device);
    usb.current = u;
    await u.open();
    await limit(u.ready(), 4000, 'The device does not answer.');
    const sectors = await limit(u.sectors(), 4000, 'The device does not answer.');
    if (sectors * SECTOR < file.size) throw new Error('The storage of this device is too small for the image.');
    note(`The device is ready. Storage: ${sectors} sectors of ${SECTOR} bytes`);
    setSize(sectors * SECTOR); setStage('found');
  }

  async function select(first) {
    let device;
    setWrong('');
    try { device = await navigator.usb.requestDevice({ filters: [FILTER] }); } catch { note('No device was selected'); setWrong('No device was selected.'); return; }
    note(`USB device ${[device.vendorId, device.productId].map((n) => n.toString(16).padStart(4, '0')).join(':')} selected`);
    try {
      if (!first) { await look(device); return; }
      setStage('loading');
      const u = new Rockusb(device);
      usb.current = u;
      const files = await startFiles(note);
      await u.open();
      for (const [which, bytes] of files) { const program = which === 0x472 ? tell(bytes, board.slug, file.size / SECTOR) : bytes; await limit(u.load(which, program), 8000, 'The device did not take the start file.'); note(`Sent ${program.length} bytes to its memory, request 0x${which.toString(16)}`); await wait(100); }
      await wait(300);
      await u.close();
      const back = await comesBack(device);
      note(back ? 'The device is back on USB' : 'The browser needs permission once more');
      if (back) await look(back); else setStage('select');
    } catch (e) { failed(e); }
  }

  async function install() {
    setPart(0); setLeft('');
    const begin = Date.now();
    let last = 0, told = 0;
    note(`Erasing the device and writing ${file.name}`);
    // With a check, writing is the first half of the bar and checking the second one.
    const halves = verify ? 2 : 1;
    const show = (half) => (p) => {
      const all = (half + p) / halves;
      if (all - last < 0.004 && p < 1) return;
      last = all; setPart(all);
      if (Math.floor(p * 4) > told) { told = Math.floor(p * 4); note(`${half ? 'Compared' : 'Written'}: ${told * 25} %`); }
      const s = ((Date.now() - begin) / 1000) * (1 / all - 1);
      setLeft(Date.now() - begin < 3000 ? '' : s > 90 ? `About ${Math.round(s / 60)} minutes left` : s > 10 ? `About ${Math.ceil(s / 10) * 10} seconds left` : 'Nearly there');
    };
    try {
      setStage('writing'); await go(usb.current, file, 'write', show(0));
      if (verify) {
        told = 0; note('Reading everything back');
        setStage('comparing'); await go(usb.current, file, 'compare', show(1));
      }
      await usb.current.restart().catch(() => {});
      await usb.current.close();
      note(`${verify ? 'Every byte is correct' : 'Not checked, as you asked'}. The device restarts. ${Math.round((Date.now() - begin) / 1000)} seconds`);
      setStage('done');
    } catch (e) { failed(e); }
  }

  const first = onMethod ? ['Method'] : [];
  const step = { image: 0, connect: 1, loading: 1, select: 1, done: 3 }[stage] ?? 2;
  const percent = Math.floor(part * 100);
  return (
    <Flow board={board} step={step + first.length} busy={busy} steps={[...first, 'Version', 'Connect', 'Install', 'Ready']}>
      {step === 0 && (
        <Step title="Choose the version" color="#7a5cff" picture={<Version list={list} value={chosen} onChange={(n) => { setChosen(n); setBad(''); }} disabled={getting !== null} own={own} />}>
          {!able && <p className="step__warn">This browser cannot reach USB devices. Open this page in Chrome, Edge, or another browser based on Chromium, on a computer.</p>}
          {bad && <p className="step__warn" role="alert">{bad}</p>}
          {list.length > 0 || own ? <p>This page downloads Gluur, and writes it to the {name}. That erases everything on the device, with all its settings. It asks you again before it starts.</p> : null}
          {list.length > 0 || own ? <p>You need a USB cable that carries data. Some cables only charge.</p> : <p>There is no release for the {name} yet. If you built an image yourself, you can install it here.</p>}
          <Buttons back={getting === null ? onMethod : undefined}><button type="button" className="button button--big" disabled={!able || getting !== null || !(own || list.length)} onClick={next}>{getting === null ? 'Next' : getting < 100 ? `Downloading, ${getting} %` : 'Checking\u2026'}</button></Buttons>
          <Trouble title="Use an image that you built yourself"><p><a href="https://github.com/gluur/gluur/blob/main/images/luckfox-picokvm/README.md">How to build one</a></p><p><input type="file" accept=".img" aria-label="Your own image" disabled={getting !== null} onChange={(e) => chooseOwn(e.target.files[0])} /></p></Trouble>
        </Step>
      )}
      {step === 1 && (
        <Step title={stage === 'select' ? 'Select it once more' : 'Connect it'} color="#ffcf33" picture={<BootScene beat={stage === 'connect' ? beat : 2} />}>
          {wrong && <p className="step__warn" role="alert">{wrong} {wrong.startsWith('No device') ? 'If the list was empty, do the three steps again.' : 'Do the three steps again.'}</p>}
          {stage === 'select' ? (
            <>
              <p>The screen of your {name} now says "Connected". Your browser wants your permission a second time.</p>
              <InList name={`Gluur ${name.split(' ').pop()}`} />
              <Buttons><button type="button" className="button button--big" onClick={() => select(false)}>Select it again</button></Buttons>
            </>
          ) : (
            <>
              <ol className="beats">{DO.map((s, i) => <li key={s}><button type="button" aria-pressed={beat === i} disabled={stage === 'loading'} onClick={() => { setBeat(i); setPlay(false); }}><span>{i + 1}</span>{s}</button></li>)}</ol>
              <OnThis is="linux"><Trouble title="First time on Linux: run this once"><p>Linux lets a browser reach the device only with a rule. We did not try this yet.</p><CodeBlock language="bash">{`echo 'SUBSYSTEM=="usb", ATTR{idVendor}=="2207", ATTR{idProduct}=="110c", TAG+="uaccess"' | sudo tee /etc/udev/rules.d/70-gluur-usb.rules\nsudo udevadm control --reload`}</CodeBlock></Trouble></OnThis>
              <OnThis is="windows"><Trouble title="First time on Windows: install a driver"><p>Do the three steps. Then open <a href="https://zadig.akeo.ie/">Zadig</a>, select the device with the USB ID 2207 110C, choose WinUSB, and select Install Driver. We did not try this yet.</p></Trouble></OnThis>
              <OnThis is="macos"><p>If macOS asks to allow the accessory, select <b>Allow</b>.</p></OnThis>
              <InList name="Unknown device from Fuzhou Rockchip Electronics Company" />
              <Buttons back={stage === 'connect' ? () => setStage('image') : undefined}><button type="button" className="button button--big" disabled={stage === 'loading'} onClick={() => select(true)}>{stage === 'loading' ? 'Connecting\u2026' : 'Find my device'}</button></Buttons>
              <Trouble title="It is not in the list"><ul><li>Try another cable. With a cable that only charges, nothing appears.</li><li>Hold BOOT before you connect USB, not after.</li></ul></Trouble>
            </>
          )}
        </Step>
      )}
      {stage === 'found' && (
        <Step title={`Erase this ${name}?`} color="#2f7df6" picture={(
          <div className="swap">
            <div className="swap__tile swap__tile--file"><strong>Gluur</strong><span>{Math.round(file.size / 1e6)} MB</span></div>
            <span className="swap__arrow" aria-hidden="true">{'\u2192'}</span>
            <div className="swap__tile"><img src={small} alt="" /><strong>{name}</strong><span>{(size / 1e9).toFixed(1)} GB</span></div>
          </div>
        )}>
          <p>Installing erases <b>everything</b> on it. You cannot undo this. You lose:</p>
          <ul className="lost"><li>the system that is on it now, also if that is Gluur</li><li>all its settings, accounts and passwords</li><li>all files in its storage, such as disk images</li></ul>
          <p>The computer that it controls does not change.</p>
          <p><label className="sure"><input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} /> I understand. Erase everything on it.</label></p>
          <p><label className="sure sure--quiet"><input type="checkbox" checked={verify} onChange={(e) => setVerify(e.target.checked)} /> Check every byte afterwards, about 25 seconds</label></p>
          <Buttons back={() => { note('Stopped before writing. Nothing changed on the device.'); usb.current?.close(); usb.current = null; setSure(false); connect(); }}><button type="button" className="button button--big button--erase" disabled={!sure} onClick={install}>Erase and install</button></Buttons>
        </Step>
      )}
      {busy && (
        <Step title={stage === 'writing' ? 'Installing' : 'Checking every byte'} color="#2f7df6" picture={(
          <Peek look={[-13 + part * 26, 22]} brow={-4}><div className="bar" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow={percent}><i style={{ width: `${part * 100}%` }} /></div></Peek>
        )}>
          <p className="percent">{percent} %</p>
          <p>{left || 'This takes about a minute.'}</p>
          <p>Leave the cable connected, and keep this page open.</p>
        </Step>
      )}
      {stage === 'done' && (
        <Step wide title="Gluur is installed" color="#19b8a6" picture={<img src={wiring} alt={`The cables of the ${name}`} />}>
          <ol className="step__list">
            <li>Unplug it from this computer.</li>
            <li>Connect the cables as in the picture.</li>
            <li>After about half a minute, its screen shows an address and a QR code. Open that address, and make your account.</li>
          </ol>
          <p>Do it soon: the first visitor becomes the administrator.</p>
          <Buttons><Link className="button button--big" to="/docs/getting-started/setting-up/">More about setting it up</Link></Buttons>
        </Step>
      )}
      <Log lines={lines} />
    </Flow>
  );
}
