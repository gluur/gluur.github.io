// The steps for a device that starts from an SD card.
import React, { useRef, useState } from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import CodeBlock from '@theme/CodeBlock';
import { On, systems, useOs } from '@site/src/components/os';
import { Buttons, Flow, Step, Trouble, useImages, Version } from './Flow';
import { CardScene } from './scenes';

const hex = (sum) => [...new Uint8Array(sum)].map((b) => b.toString(16).padStart(2, '0')).join('');

function Check({ image }) {
  const [state, setState] = useState('');
  const last = useRef(null);
  async function check(f) {
    last.current = f;
    if (!f) { setState(''); return; }
    setState('Checking\u2026');
    let good = false;
    try { good = f.size === image.size && hex(await crypto.subtle.digest('SHA-256', await f.arrayBuffer())) === image.sha256; } catch { /* it could not be read */ }
    if (last.current === f) setState(good ? `This is the real version ${image.version}.` : 'This is not our file. Download it again.');
  }
  return <Trouble title="Check the download"><p>Select the file. It does not leave your computer.</p><p><input type="file" accept=".img" aria-label="Downloaded image" onChange={(e) => check(e.target.files[0])} /></p><p role="status"><b>{state}</b></p></Trouble>;
}

// `onMethod` goes back to the choice between the methods, if the device has more than one.
export default function Card({ board, onMethod }) {
  const list = useImages(board), os = useOs();
  const [step, setStep] = useState(0);
  const [chosen, setChosen] = useState(0);
  const image = list[chosen] ?? { file: 'the image' };
  const wiring = useBaseUrl(`/img/hardware/${board.slug}.svg`);
  const go = (n) => () => setStep(n);
  const first = onMethod ? ['Method'] : [];

  return (
    <Flow pills onStep={list.length > 0 ? (i) => (i < first.length ? onMethod() : setStep(i - first.length)) : undefined} board={board} step={step + first.length} steps={[...first, 'Version', 'Write the card', 'Connect']}>
      {step === 0 && (
        <Step title="Download Gluur" color="#7a5cff" picture={<Version list={list} value={chosen} onChange={setChosen} />}>
          {list.length > 0 ? (
            <>
              <p>You need a MicroSD card of 4 GB or more, and a card reader in or at your computer.</p>
              {board.card && <p>{board.card.which}</p>}
              <p><a className="button button--big" href={image.url} onClick={() => setTimeout(go(1), 600)}>Download</a><small className="step__small">{image.file}, {Math.round(image.size / 1e6)} MB</small></p>
              <Buttons back={onMethod}><button type="button" className="flow__link" onClick={go(1)}>I have it already</button></Buttons>
              <Check key={image.file} image={image} />
            </>
          ) : <><p>There is no image of the {board.name} to download yet.</p><Buttons back={onMethod}><Link className="button button--big" to={`/docs/hardware/${board.slug}/`}>See how far it is</Link></Buttons></>}
        </Step>
      )}
      {step === 1 && (
        <Step title="Write it to the card" color="#ff8a3d" picture={<CardScene />}>
          <ol className="step__list">
            <li>Install <a href="https://www.raspberrypi.com/software/">Raspberry Pi Imager</a> for {systems[os]}, and open it. It works for this device too.</li>
            <li>If it asks for a model, select <b>No filtering</b>. For the operating system, select <b>Use custom</b>, and choose <code>{image.file}</code>.</li>
            <li>Choose your card, and start. If it asks for settings, skip them.</li>
          </ol>
          <p className="step__warn">Everything on the card is erased.</p>
          <On is="windows"><p>If Windows then offers to format the card, say no.</p></On>
          <On is="macos"><p>If macOS then says that it cannot read the card, select <b>Eject</b>.</p></On>
          <Buttons back={go(0)}><button type="button" className="button button--big" onClick={go(2)}>The card is ready</button></Buttons>
          <On is="macos"><Trouble title="Use the terminal instead"><p>Find the number of the card with <code>diskutil list</code>, and compare the size to be sure. Put it in the place of <code>N</code>:</p><CodeBlock language="bash">{`diskutil unmountDisk /dev/diskN\nsudo dd if=${image.file} of=/dev/rdiskN bs=4m\ndiskutil eject /dev/diskN`}</CodeBlock></Trouble></On>
          <On is="linux"><Trouble title="Use the terminal instead"><p>Find the name of the card with <code>lsblk</code>, and compare the size to be sure. Put it in the place of <code>sdX</code>:</p><CodeBlock language="bash">{`sudo dd if=${image.file} of=/dev/sdX bs=4M conv=fsync`}</CodeBlock></Trouble></On>
        </Step>
      )}
      {step === 2 && (
        <Step wide title="Connect it" color="#19b8a6" picture={<img src={wiring} alt={`The cables of the ${board.name}`} />}>
          <ol className="step__list">
            <li>{board.card ? board.card.put : `Take the power away from the ${board.name}, and put the card in.`}{!onMethod && !board.card && ' If there is another card in it, keep that one: with it you can go back.'}{onMethod && ' The original system stays on the device: without the card, it starts again.'}</li>
            <li>Connect the cables as in the picture.{!onMethod && board.can.power[0] !== 'absent' && ' Leave the cable for the power and reset buttons off until the page works.'}</li>
            <li>Wait about three minutes. Later starts are faster.</li>
            <li>Open its page, and make your account. Do it soon: the first visitor becomes the administrator.</li>
          </ol>
          <Buttons back={go(1)}><Link className="button button--big" to="/docs/getting-started/setting-up/">How to open its page</Link></Buttons>
        </Step>
      )}
    </Flow>
  );
}
