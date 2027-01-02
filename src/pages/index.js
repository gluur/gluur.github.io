import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Wall from '@site/src/components/Wall';
import { Boards } from '@site/src/components/boards';
import list from '@site/static/updates.json';

const newest = list.releases[0].version;

const states = { closed: 'Still closed', open: 'Open, with our fixes', ours: 'Open, written by us' };
const path = [
  ['HDMI chip', 'closed', 'Its firmware is stored in the chip'],
  ['Capture drivers', 'open', 'Read and scale the picture'],
  ['Encoder firmware', 'ours', 'Makes H.264 inside the chip'],
  ['Video control', 'ours', 'Replaces the closed library'],
  ['Server and page', 'ours', 'Bring the video to your browser'],
];

export default function Home() {
  return (
    <Layout title="See and control a computer from your browser" description="Gluur is open source software for small KVM-over-IP devices such as the NanoKVM, JetKVM, PicoKVM, and PiKVM, including the video stack.">
      <header className="hero-gluur">
        <Wall />
        <div className="hero-gluur__text">
          <h1>Your computer, from any browser</h1>
          <p>Gluur is open source software for small devices that plug into a computer. You see its screen and use its keyboard, mouse, and power button, even in the BIOS or after a crash. The video stack is open too, wherever that is possible.</p>
          <Link className="button button--yellow" to="/install/">Install Gluur</Link>
          <Link className="button button--line" to="/docs/">Read how it works</Link>
          <Link className="button button--line" to="/docs/hardware/">Find your device</Link>
        </div>
      </header>
      <section className="open-video"><div>
        <h2>Open source, down to the video encoder</h2>
        <p className="open-video__lead">The original system of the NanoKVM comes with a closed video library and closed encoder firmware. We wrote our own for both. Where a part is still closed, we say so.</p>
        <ol className="path" aria-label="The way of the picture on a NanoKVM">
          {path.map(([name, state, text]) => <li key={name} className={`path__${state}`}><strong>{name}</strong><span className="path__state">{states[state]}</span><span>{text}</span></li>)}
        </ol>
        <p className="open-video__note">This is the path of the picture on the NanoKVM Cube, Lite, and PCIe.</p>
        <Link className="button button--primary" to="/docs/project/open-video/">See what is open on each device</Link>
      </div></section>
      <main className="front">
        <section className="split">
          <div>
            <h2>What you can do</h2>
            <ul>
              <li>Watch the screen in H.264 video, together with others</li>
              <li>Type, click, and paste text, also in the BIOS</li>
              <li>Press the power and reset buttons, if the device is connected to them</li>
              <li>Start the computer from a CD or disk image that you upload</li>
              <li>Give each user their own permissions, with passkeys and login codes</li>
              <li>Let an AI agent help, if you turn that on</li>
            </ul>
            <p>Gluur is in development and not ready for daily use. The newest test version is <Link className="plain-link" to={`/updates/#${newest}`}>{newest}</Link>. <Link className="plain-link" to="/docs/project/status/">See what works today</Link>.</p>
          </div>
          <img src={useBaseUrl('/img/live.png')} alt="The Gluur page in a browser, with the screen of a simulated computer and buttons for keys, power, disk, full screen, and settings" width="1280" height="800" />
        </section>
        <h2>Supported hardware</h2>
        <p>There are images and signed updates for these three. So far they are test versions.</p>
        <Boards stage="supported" />
        <h2>In development</h2>
        <p>You can already install Gluur on the JetKVM with a card slot and on the Luckfox PicoKVM. The picture, the keyboard, and the touch screen work on both. For the Raspberry Pi 4 and PiKVM, there is a package to try.</p>
        <Boards stage="development" />
      </main>
    </Layout>
  );
}
