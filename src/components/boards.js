import React from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { boards, features, words } from '@site/src/data/boards.mjs';

export const State = ({ is, children }) => <span className={`state state--${is}`}>{children ?? words[is]}</span>;

export function WhatWorks({ board }) {
  const { can } = boards.find((b) => b.slug === board);
  return (
    <table>
      <thead><tr><th scope="col">Feature</th><th scope="col">State</th><th scope="col">Details</th></tr></thead>
      <tbody>{Object.entries(features).map(([key, name]) => <tr key={key}><td>{name}</td><td><State is={can[key][0]} /></td><td>{can[key][1]}</td></tr>)}</tbody>
    </table>
  );
}

function Card({ slug, name, text, state, stage }) {
  return (
    <Link className="board card" to={`/docs/hardware/${slug}/`}>
      <img src={useBaseUrl(`/img/hardware/${slug}-small.svg`)} alt="" width="360" height="220" loading="lazy" />
      <span className="board__name">{name}</span><span>{<State is={state}>{stage}</State>}</span><span className="board__text">{text}</span>
    </Link>
  );
}
export const Boards = () => <div className="boards">{boards.map((b) => <Card key={b.slug} {...b} />)}</div>;

export function Drawing({ name, alt, children }) {
  return <figure className="drawing"><img src={useBaseUrl(`/img/hardware/${name}.svg`)} alt={alt} />{children && <figcaption>{children}</figcaption>}</figure>;
}
