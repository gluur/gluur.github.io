import React, { useEffect, useState } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import MDXContent from '@theme/MDXContent';
import { boards } from '@site/src/data/boards.mjs';
import { Stage } from '@site/src/components/boards';
import Card from '@site/docs/_parts/_install-nanokvm.mdx';
import Flasher from '@site/src/flasher/Flasher';

const ways = { card: 'With an SD card', usb: 'Over USB, from this page', package: 'As a package', none: 'Not possible yet' };

function Choice({ board, chosen }) {
  return (
    <a className="board card" href={`#${board.slug}`} aria-current={chosen ? 'true' : undefined}>
      <img src={useBaseUrl(`/img/hardware/${board.slug}-small.svg`)} alt="" width="360" height="220" />
      <span className="board__name">{board.name}</span><span className="board__text">{ways[board.install]}</span>
    </a>
  );
}

function How({ board }) {
  const page = `/docs/hardware/${board.slug}/`;
  const more = <p>See <Link to={page}>the page of the {board.name}</Link> for its cables, what works, and the way back to the original system.</p>;
  switch (board.install) {
    case 'card': return <>{more}<Card lite={board.slug === 'nanokvm-lite'} /></>;
    case 'usb': return (
      <>
        {more}
        <div className="alert alert--warning"><p>This is in development. Install it only on a device that you can do without for a while. There is no image to download yet: you need one that you <a href="https://github.com/gluur/gluur/blob/main/images/picokvm/README.md">built yourself</a>. Windows and Linux were not tried yet.</p></div>
        <Flasher name={board.name} />
      </>
    );
    case 'package': return <p>On the {board.name}, Gluur is a package on top of the system that is there already. <Link to={`${page}#installing`}>See how to install it</Link>.</p>;
    default: return <p>There is nothing to install on the {board.name} yet. <Link to={page}>See how far it is</Link>.</p>;
  }
}

export default function Page() {
  const [slug, setSlug] = useState('');
  useEffect(() => {
    const read = () => setSlug(window.location.hash.slice(1));
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);
  const board = boards.find((b) => b.slug === slug);
  // The browser cannot jump to it: it is made after the click.
  useEffect(() => { if (board) document.getElementById('how')?.scrollIntoView(); }, [board]);
  return (
    <Layout title="Install Gluur" description="Pick your device, and install Gluur on it: with an SD card, or over USB from your browser.">
      <main className="front markdown">
        <h1>Install Gluur</h1>
        <h2>Pick your device</h2>
        <nav className="boards" aria-label="Devices">{boards.map((b) => <Choice key={b.slug} board={b} chosen={b === board} />)}</nav>
        {board && (
          <section id="how" key={board.slug} className="how">
            <div className="how__head"><img src={`/img/hardware/${board.slug}-small.svg`} alt="" width="360" height="220" /><div><h2>{board.name}</h2><p><Stage board={board.slug} /></p></div></div>
            <MDXContent><How board={board} /></MDXContent>
          </section>
        )}
      </main>
    </Layout>
  );
}

