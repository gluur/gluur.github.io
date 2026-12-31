import React from 'react';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import Link from '@docusaurus/Link';
import list from '@site/static/updates.json';
import { boards } from '@site/src/data/boards.mjs';

const kinds = { system: 'Whole system', server: 'Server only' };
const nameOf = (slug) => boards.find((b) => b.slug === slug)?.name ?? slug;
const place = ({ version, file }) => `https://github.com/gluur/gluur/releases/download/v${encodeURIComponent(version)}/${encodeURIComponent(file.name)}`;

const versions = [...new Set(list.releases.map((r) => r.version))];

function File({ release }) {
  const { kind, version, server, boards: slugs, date, file } = release;
  const devices = slugs.map(nameOf).join(', ');
  return (
    <>
      <Heading as="h3" id={file.name}>{devices}</Heading>
      <p><Link className="button button--primary" href={place(release)} aria-label={`Download the update for ${devices}`}>Download the update</Link></p>
      <table>
        <tbody>
          <tr><th scope="row">Contents</th><td>{kinds[kind]}{kind === 'system' && server !== version ? `, with server ${server}` : ''}</td></tr>
          <tr><th scope="row">Date</th><td>{date}</td></tr>
          <tr><th scope="row">File</th><td>{file.name}, {(file.size / 1e6).toFixed(1)} MB</td></tr>
          <tr><th scope="row">SHA-256</th><td><code style={{ overflowWrap: 'anywhere' }}>{file.sha256}</code></td></tr>
        </tbody>
      </table>
    </>
  );
}

function Version({ version }) {
  const files = list.releases.filter((r) => r.version === version);
  const notes = [...new Set(files.flatMap((r) => r.notes ?? []))];
  return (
    <section>
      {/* The page of a device links to this id. */}
      <Heading as="h2" id={version}>{version}</Heading>
      {version.includes('-') && <p><strong>This is a test version.</strong> Install it only on a device that you can do without.</p>}
      {notes.length > 0 && <ul>{notes.map((n) => <li key={n}>{n}</li>)}</ul>}
      {files.map((r) => <File key={r.file.name} release={r} />)}
    </section>
  );
}

export default function Updates() {
  return (
    <Layout title="Updates" description="Download signed updates for devices that run Gluur.">
      <main className="front">
        <h1>Updates</h1>
        <p>From 0.1.0-rc.4 on, a device downloads and installs a new version when you select the button in its settings. For an older version, or a device without internet, download the file here and choose it in the settings. <Link to="/docs/managing/updates/">See how to install an update</Link>.</p>
        <p>The device checks the signature, and refuses a file that the project did not sign.</p>
        {versions.length ? versions.map((v) => <Version key={v} version={v} />) : <p>There are no updates yet.</p>}
      </main>
    </Layout>
  );
}
