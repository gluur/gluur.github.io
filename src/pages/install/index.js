import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { boards, makers } from '@site/src/data/boards.mjs';

const ways = { card: 'With an SD card', usb: 'Over USB, or with an SD card', package: 'As a package' };

function Choice({ slug, name, install }) {
  return (
    <Link className={`choice choice--${install[0] ?? 'none'}`} to={`/install/${slug}/`}>
      <img src={useBaseUrl(`/img/hardware/${slug}-small.svg`)} alt="" width="360" height="220" />
      <strong>{name}</strong><span>{ways[install[0]] ?? 'Not ready yet'}</span>
    </Link>
  );
}

export default function Page() {
  return (
    <Layout title="Install Gluur" description="Pick your device, and install Gluur on it: with an SD card, or over USB from your browser.">
      <main className="front">
        <h1>Which device do you have?</h1>
        <div className="makers">
          {makers.map((m) => {
            const own = boards.filter((b) => b.maker === m);
            return <section key={m} className="maker" style={{ '--n': own.length }}><h2>{m}</h2><div>{own.map((b) => <Choice key={b.slug} {...b} />)}</div></section>;
          })}
        </div>
      </main>
    </Layout>
  );
}
