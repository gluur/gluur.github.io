import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import MDXContent from '@theme/MDXContent';
import { boards } from '@site/src/data/boards.mjs';
import { Stage } from '@site/src/components/boards';
import { OsPills } from '@site/src/components/os';
import Card from '@site/docs/_parts/_install-nanokvm.mdx';
import Flasher from './Flasher';

function How({ board }) {
  const page = `/docs/hardware/${board.slug}/`;
  const more = <p>See <Link to={page}>the page of the {board.name}</Link> for its cables, what works, and the way back to the original system.</p>;
  switch (board.install) {
    case 'card': return <>{more}<Card lite={board.slug === 'nanokvm-lite'} /></>;
    case 'usb': return (
      <>
        {more}
        <div className="alert alert--warning"><p>This is in development. Install it only on a device that you can do without for a while. There is no image to download yet: you need one that you <a href="https://github.com/gluur/gluur/blob/main/images/picokvm/README.md">built yourself</a>.</p></div>
        <OsPills />
        <Flasher name={board.name} />
      </>
    );
    case 'package': return <p>On the {board.name}, Gluur is a package on top of the system that is there already. The commands run on the device itself, so they are the same for each computer. <Link to={`${page}#installing`}>See how to install it</Link>.</p>;
    default: return <p>There is nothing to install on the {board.name} yet. <Link to={page}>See how far it is</Link>.</p>;
  }
}

export default function Device({ route }) {
  const board = boards.find((b) => b.slug === route.slug);
  return (
    <Layout title={`Install Gluur on the ${board.name}`} description={`How to install Gluur on the ${board.name}.`}>
      <main className="front markdown">
        <p><Link to="/flasher/">All devices</Link></p>
        <div className="how">
          <div className="how__head"><img src={useBaseUrl(`/img/hardware/${board.slug}-small.svg`)} alt="" width="360" height="220" /><div><h1>Install Gluur on the {board.name}</h1><p><Stage board={board.slug} /></p></div></div>
          <MDXContent><How board={board} /></MDXContent>
        </div>
      </main>
    </Layout>
  );
}
