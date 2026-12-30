import React, { useEffect, useState } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { boards } from '@site/src/data/boards.mjs';
import { Buttons, Flow, Step } from './Flow';
import Card from './Card';
import Flasher from './Flasher';
import { CardScene, UsbScene } from './scenes';

// Devices without steps on this page
function Other({ board }) {
  const page = `/docs/hardware/${board.slug}/`, is = board.install[0] === 'package';
  return (
    <Flow board={board}>
      <Step title={is ? 'Install it as a package' : 'Not ready yet'} color={is ? '#f0506e' : '#767c89'} picture={<img src={useBaseUrl(`/img/hardware/${board.slug}-small.svg`)} alt="" />}>
        <p>{is ? `On the ${board.name}, Gluur is a package on top of the system that is there already. You run the commands on the device itself, so your computer makes no difference.` : `We are working on the ${board.name}. There is nothing to install yet.`}</p>
        <Buttons><Link className="button button--big" to={is ? `${page}#installing` : page}>{is ? 'See the commands' : 'See how far it is'}</Link></Buttons>
      </Step>
    </Flow>
  );
}

const kinds = { card: Card, usb: Flasher };
const methods = {
  usb: { title: 'On the device', color: '#ffcf33', Scene: UsbScene, text: 'Over USB, from this page. No SD card needed. This erases everything on the device, with its settings. Not for the Lite models, because they have no storage of their own.' },
  card: { title: 'On a MicroSD card', color: '#ff8a3d', Scene: CardScene, text: 'The original system stays. Take the card out, and it is back. This does not work if Gluur is already on the device itself.' },
};

function Methods({ board, onChoose }) {
  const [able, setAble] = useState(true);
  useEffect(() => { setAble('usb' in navigator); }, []);
  return (
    <Flow board={board} steps={['Method', 'Version', 'Install']}>
      <h2 className="methods__title">How would you like to install Gluur?</h2>
      <div className="methods">
        {board.install.map((id) => {
          const { title, color, Scene, text } = methods[id];
          const off = id === 'usb' && !able;
          return (
            <button key={id} type="button" className="method" disabled={off} onClick={() => onChoose(id)}>
              <span className="method__picture" style={{ '--panel': color }}><Scene /></span>
              {off && <span className="method__off"><b>Not possible in this browser.</b> Open this page in Chrome, Edge, or another browser based on Chromium, on a computer. Safari and Firefox cannot reach USB devices.</span>}
              <strong>{title}</strong><span className="method__text">{text}</span>
            </button>
          );
        })}
      </div>
    </Flow>
  );
}

export default function Device({ route }) {
  const board = boards.find((b) => b.slug === route.slug), choice = board.install.length > 1;
  const [method, setMethod] = useState(choice ? null : board.install[0]);
  const How = kinds[method] ?? Other;
  return (
    <Layout title={`Install Gluur on the ${board.name}`} description={`How to install Gluur on the ${board.name}.`}>
      <main className="front">{choice && !method ? <Methods board={board} onChoose={setMethod} /> : <How board={board} onMethod={choice ? () => setMethod(null) : undefined} />}</main>
    </Layout>
  );
}
