import React from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { boards, features, stages, words } from '@site/src/data/boards.mjs';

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

function Card({ slug, name, text, stage }) {
  return (
    <Link className="board card" to={`/docs/hardware/${slug}/`}>
      <img src={useBaseUrl(`/img/hardware/${slug}-small.svg`)} alt="" width="360" height="220" loading="lazy" />
      <span className="board__name">{name}</span><span>{<State is={stages[stage][1]}>{stages[stage][0]}</State>}</span><span className="board__text">{text}</span>
    </Link>
  );
}
// All devices of one stage, or of both, with the supported ones first.
export const Boards = ({ stage }) => <div className="boards">{boards.filter((b) => !stage || b.stage === stage).map((b) => <Card key={b.slug} {...b} />)}</div>;
export const Stage = ({ board }) => { const [name, look] = stages[boards.find((b) => b.slug === board).stage]; return <State is={look}>{name}</State>; };

export function Drawing({ name, alt, children }) {
  return <figure className="drawing"><img src={useBaseUrl(`/img/hardware/${name}.svg`)} alt={alt} />{children && <figcaption>{children}</figcaption>}</figure>;
}
