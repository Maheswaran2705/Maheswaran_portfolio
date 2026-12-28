"use client";

import { useEffect, useState } from "react";
import { flows, nodes, type NodeId } from "@/lib/content";

type Box = { x: number; y: number; w: number };
type Layout = { width: number; height: number; box: number; font: number; api: Box; at: Record<NodeId, Box> };

const wide: Layout = {
  width: 1000, height: 430, box: 74, font: 21,
  api: { x: 500, y: 215, w: 996 },
  at: {
    site: { x: 170, y: 40, w: 220 }, admin: { x: 500, y: 40, w: 220 }, staff: { x: 830, y: 40, w: 220 },
    mysql: { x: 91, y: 390, w: 178 }, s3: { x: 295, y: 390, w: 178 }, razorpay: { x: 500, y: 390, w: 178 }, housing: { x: 705, y: 390, w: 178 }, acres: { x: 909, y: 390, w: 178 },
  },
};
const narrow: Layout = {
  width: 360, height: 400, box: 46, font: 13.5,
  api: { x: 180, y: 130, w: 356 },
  at: {
    site: { x: 57, y: 25, w: 110 }, admin: { x: 180, y: 25, w: 110 }, staff: { x: 303, y: 25, w: 110 },
    mysql: { x: 119, y: 255, w: 92 }, s3: { x: 241, y: 255, w: 92 }, razorpay: { x: 57, y: 375, w: 106 }, housing: { x: 180, y: 375, w: 106 }, acres: { x: 303, y: 375, w: 106 },
  },
};

const STEP_MS = 1900;

function Diagram({ layout: l, step, flow, className }: { layout: Layout; step: number; flow: number; className: string }) {
  const now = flows[flow].steps[step];
  const box = (b: Box, label: string, on: boolean, big = false) => (
    <g className="node" data-on={on || undefined}>
      <rect x={b.x - b.w / 2} y={b.y - l.box / 2} width={b.w} height={l.box} rx={l.box * 0.16} />
      <text x={b.x} y={b.y} fontSize={big ? l.font * 1.15 : l.font}>{label}</text>
    </g>
  );
  const ends = (b: Box) => {
    const dir = b.y < l.api.y ? -1 : 1;
    return { api: l.api.y + (dir * l.box) / 2, node: b.y - (dir * l.box) / 2 };
  };
  return (
    <svg className={`diagram ${className}`} viewBox={`-2 -2 ${l.width + 4} ${l.height + 4}`} aria-hidden="true">
      {(Object.keys(nodes) as NodeId[]).map((id) => {
        const b = l.at[id], e = ends(b);
        return <line key={id} className="wire" data-on={now?.node === id || undefined} x1={b.x} x2={b.x} y1={e.api} y2={e.node} />;
      })}
      {box(l.api, "FastAPI", !!now, true)}
      {(Object.keys(nodes) as NodeId[]).map((id) => <g key={id}>{box(l.at[id], nodes[id], now?.node === id)}</g>)}
      {now && (() => {
        const b = l.at[now.node], e = ends(b);
        const [a, z] = now.to === "api" ? [e.node, e.api] : [e.api, e.node];
        return <circle key={`${flow}-${step}`} className="pulse" r={l.box * 0.13} cx={b.x} style={{ "--a": `${a}px`, "--z": `${z}px` } as React.CSSProperties} />;
      })()}
    </svg>
  );
}

/** How the platform fits together. Choosing an event plays its path through the system. */
export default function Architecture() {
  const [flow, setFlow] = useState(0);
  const [step, setStep] = useState(-1);
  const steps = flows[flow].steps;
  const playing = step >= 0 && step < steps.length;

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setStep((s) => s + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [playing, step, flow]);

  return (
    <figure className="architecture">
      <figcaption>Pick an event to follow it through the system.</figcaption>
      <div className="events">
        {flows.map((f, i) => (
          <button key={f.title} type="button" aria-pressed={flow === i} onClick={() => { setFlow(i); setStep(0); }}>{f.title}</button>
        ))}
      </div>
      <Diagram layout={wide} step={step} flow={flow} className="is-wide" />
      <Diagram layout={narrow} step={step} flow={flow} className="is-narrow" />
      <ol className="steps">
        {steps.map((s, i) => (
          <li key={s.text} data-state={i < step ? "done" : i === step ? "now" : "next"} aria-current={i === step ? "step" : undefined}>{s.text}</li>
        ))}
      </ol>
      <p className="sr-only" role="status">{playing ? steps[step].text : step >= steps.length ? "Finished" : ""}</p>
    </figure>
  );
}
