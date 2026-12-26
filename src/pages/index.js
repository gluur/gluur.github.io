import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Eyes from '@site/src/components/Eyes';
import { Boards } from '@site/src/components/boards';

export default function Home() {
  return (
    <Layout title="See and control a computer from your browser" description="Gluur is open source software for small KVM-over-IP devices such as the NanoKVM, the Raspberry Pi, and PiKVM, including the video stack.">
      <header className="hero-gluur"><div>
        <div>
          <h1>Your computer, from any browser</h1>
          <p>Gluur is open source software for small devices that plug into a computer. You see its screen and use its keyboard, mouse, and power button, even in the BIOS or after a crash.</p>
          <Link className="button button--dark" to="/docs/">Read how it works</Link>
          <Link className="button button--line" to="/docs/hardware/">Find your device</Link>
        </div>
        <Eyes />
      </div></header>
      <main className="front">
        <section className="split">
          <div>
            <h2>What you can do</h2>
            <ul>
              <li>Watch the screen in H.264 video, together with others</li>
              <li>Type, click, and press the power button</li>
              <li>Start the computer from a CD or disk image that you upload</li>
              <li>Give each user their own permissions, with passkeys and login codes</li>
              <li>Let an AI agent help, if you turn that on</li>
            </ul>
            <p>Gluur is in development and not ready for daily use. <Link className="plain-link" to="/docs/project/status/">See what works today</Link>.</p>
          </div>
          <img src={useBaseUrl('/img/live.png')} alt="The Gluur page in a browser, with the screen of a simulated computer and buttons for keys, power, disk, full screen, and settings" width="1280" height="800" />
        </section>
        <h2>Open source, down to the video encoder</h2>
        <p>On devices such as the NanoKVM, important parts that capture and encode the picture originally come only as finished files without source. Gluur replaces them with open ones wherever that is possible. For the NanoKVM, we wrote the firmware of the H.264 encoder and the code that controls it ourselves.</p>
        <p><Link className="plain-link" to="/docs/project/open-video/">See what is open, and what is still closed</Link>.</p>
        <h2>Supported hardware</h2>
        <Boards />
      </main>
    </Layout>
  );
}
