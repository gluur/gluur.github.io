import React, { useEffect, useRef, useState } from 'react';
import images from '@site/src/data/images.json';
import Link from '@docusaurus/Link';
import { Hand, Head } from '@site/src/components/Wall';
import { OsPills } from '@site/src/components/os';

/** The frame of an installation: the steps at the top, and below them a picture beside the text of one step. With `onStep` you can select the steps. */
export function Flow({ board, steps = [], step = 0, busy, pills, onStep, children }) {
  const top = useRef(null), first = useRef(step === 0);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    top.current.querySelector('h2')?.focus({ preventScroll: true });
    if (top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView();
  }, [step]);
  return (
    <div className="flow" ref={top}>
      <header className="flow__head">
        <div><Link className="flow__back" to="/install/" style={busy ? { visibility: 'hidden' } : undefined}>{'\u2190'} Another device</Link><h1>{board.name}</h1></div>
        {pills && <OsPills />}
      </header>
      {steps.length > 0 && (
        <ol className="flow__steps">
          {steps.map((s, i) => {
            const label = <><span>{i < step ? '\u2713' : i + 1}</span>{s}</>;
            return <li key={s} className={i < step ? 'is-done' : ''} aria-current={i === step ? 'step' : undefined}>{onStep ? <button type="button" onClick={() => onStep(i)}>{label}</button> : label}</li>;
          })}
        </ol>
      )}
      {children}
    </div>
  );
}

export function Step({ title, color, picture, wide, children }) {
  return (
    <section className={`step${wide ? ' step--wide' : ''}`}>
      <div className="step__picture" style={{ '--panel': color }}>{picture}</div>
      <div className="step__text"><h2 tabIndex={-1}>{title}</h2>{children}</div>
    </section>
  );
}

export const Buttons = ({ back, children }) => <div className="step__buttons">{children}{back && <button type="button" className="flow__link" onClick={back}>Back</button>}</div>;
export const Trouble = ({ title, children }) => <details className="flow__more"><summary>{title}</summary>{children}</details>;

/** The face looks over something, and holds it with both hands. */
export function Peek({ look, brow, children }) {
  return (
    <div className="peek">
      <div className="peek__top" aria-hidden="true"><Head look={look} brow={brow} /></div>
      <div className="peek__wall">{children}<div className="peek__hands" aria-hidden="true"><Hand side="left" /><Hand side="right" /></div></div>
    </div>
  );
}

/** The images of a device, the newest first. On the computer of a developer also the ones in static/flasher-test. */
export function useImages({ image }) {
  const [more, setMore] = useState([]);
  useEffect(() => {
    if (window.location.hostname !== 'localhost') return;
    fetch('/flasher-test/images.json').then((r) => (r.ok ? r.json() : [])).then(setMore, () => {});
  }, []);
  return [...more, ...images].filter((i) => i.image === image);
}

/** The face holds a sign, and there you select the version. */
export function Version({ list, value, onChange, disabled, own }) {
  return (
    <Peek look={disabled ? [0, 24] : undefined}>
      <div className="sign">
        {own ? <><strong>{own.name}</strong><span>Your own image</span></> : list.length > 0 ? (
          <>
            <label htmlFor="version">Version</label>
            <select id="version" value={value} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))}>{list.map((i, n) => <option key={i.file} value={n}>{i.version}{n === 0 ? ' (newest)' : ''}</option>)}</select>
            <span>{new Date(`${list[value].date}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}{list[value].test ? ', test version' : ''}</span>
          </>
        ) : <><strong>No release yet</strong><span>We are still working on it</span></>}
      </div>
    </Peek>
  );
}
