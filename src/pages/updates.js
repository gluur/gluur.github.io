import React from 'react';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import Link from '@docusaurus/Link';
import list from '@site/static/updates.json';
import { boards } from '@site/src/data/boards.mjs';

const kinds = { system: 'Whole system', server: 'Server only' };
const nameOf = (slug) => boards.find((b) => b.slug === slug)?.name ?? slug;
const place = ({ version, file }) => `https://github.com/gluur/gluur/releases/download/v${encodeURIComponent(version)}/${encodeURIComponent(file.name)}`;

function Release({ release }) {
  const { kind, version, server, boards: slugs, date, file, notes = [] } = release;
  return (
    <section>
      {/* The page of a device links to this id. */}
      <Heading as="h2" id={version}>{version}</Heading>
      {version.includes('-') && <p><strong>This is a test version.</strong> Install it only on a device that you can do without.</p>}
      <p><Link className="button button--primary" href={place(release)}>Download the update</Link></p>
      <table>
        <tbody>
          <tr><th scope="row">Devices</th><td>{slugs.map(nameOf).join(', ')}</td></tr>
          <tr><th scope="row">Contents</th><td>{kinds[kind]}{kind === 'system' && server !== version ? `, with server ${server}` : ''}</td></tr>
          <tr><th scope="row">Date</th><td>{date}</td></tr>
          <tr><th scope="row">File</th><td>{file.name}, {(file.size / 1e6).toFixed(1)} MB</td></tr>
          <tr><th scope="row">SHA-256</th><td><code style={{ overflowWrap: 'anywhere' }}>{file.sha256}</code></td></tr>
        </tbody>
      </table>
      {notes.length > 0 && <ul>{notes.map((n) => <li key={n}>{n}</li>)}</ul>}
    </section>
  );
}

export default function Updates() {
  return (
    <Layout title="Updates" description="Download signed updates for devices that run Gluur.">
      <main className="front">
        <h1>Updates</h1>
        <p>Download the file for your device, then upload it in the settings of the device. <Link to="/docs/managing/updates/">See how to install an update</Link>.</p>
        <p>The device checks the signature, and refuses a file that the project did not sign.</p>
        {list.releases.length ? list.releases.map((r) => <Release key={`${r.kind} ${r.version}`} release={r} />) : <p>There are no updates yet.</p>}
      </main>
    </Layout>
  );
}
