import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { boards, makers } from '@site/src/data/boards.mjs';

const ways = { card: 'With an SD card', usb: 'Over USB, from your browser', package: 'As a package', none: 'Not possible yet' };

function Choice({ slug, name, install }) {
  return (
    <Link className="board card" to={`/flasher/${slug}/`}>
      <img src={useBaseUrl(`/img/hardware/${slug}-small.svg`)} alt="" width="360" height="220" />
      <span className="board__name">{name}</span><span className="board__text">{ways[install]}</span>
    </Link>
  );
}

export default function Page() {
  return (
    <Layout title="Install Gluur" description="Pick your device, and install Gluur on it: with an SD card, or over USB from your browser.">
      <main className="front">
        <h1>Pick your device</h1>
        {makers.map((m) => (
          <React.Fragment key={m}>
            <h2>{m}</h2>
            <div className="boards">{boards.filter((b) => b.maker === m).map((b) => <Choice key={b.slug} {...b} />)}</div>
          </React.Fragment>
        ))}
      </main>
    </Layout>
  );
}
