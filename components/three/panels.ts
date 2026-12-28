import * as THREE from "three";
import { slab } from "./models";

/* Glass panels that float beside the character. Everything on them is drawn as crisp text. */
const MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
const K = 300; // pixels per world unit
type Ink = [text: string, color: string];
const KEY = "#ff8fc7", FN = "#7fd1ff", STR = "#8df0b2", PLAIN = "#dbe7ff", TYPE = "#ffd58a", DIM = "#7c93c9";

const code: Ink[][] = [
  [["from", KEY], [" fastapi ", PLAIN], ["import", KEY], [" FastAPI, Depends", TYPE]],
  [],
  [["app = ", PLAIN], ["FastAPI", FN], ["()", DIM]],
  [],
  [["@app.post", FN], ["(", DIM], ['"/orders"', STR], [")", DIM]],
  [["def ", KEY], ["place_order", FN], ["(order: ", PLAIN], ["Order", TYPE], [",", DIM]],
  [["    user = ", PLAIN], ["Depends", FN], ["(authenticate)):", PLAIN]],
  [["    db.", PLAIN], ["add", FN], ["(order)", PLAIN]],
  [["    db.", PLAIN], ["commit", FN], ["()", DIM]],
  [["    return ", KEY], ["order", PLAIN]],
];
const LETTERS = code.reduce((n, l) => n + l.reduce((m, [t]) => m + t.length, 0), 0);

function sheet(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * K);
  canvas.height = Math.round(h * K);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return { canvas, ctx: canvas.getContext("2d")!, map };
}

function frame(ctx: CanvasRenderingContext2D, w: number, h: number, r: number, fill: number) {
  ctx.clearRect(0, 0, w, h);
  ctx.beginPath();
  ctx.roundRect(5, 5, w - 10, h - 10, r);
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, `rgba(38,92,210,${fill})`);
  g.addColorStop(0.5, `rgba(9,20,54,${fill + 0.18})`);
  g.addColorStop(1, `rgba(14,38,104,${fill})`);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 5;
  const edge = ctx.createLinearGradient(0, 0, w, h);
  edge.addColorStop(0, "#7cc4ff");
  edge.addColorStop(0.55, "#2f6fe0");
  edge.addColorStop(1, "#58a9ff");
  ctx.strokeStyle = edge;
  ctx.stroke();
}

function glass(w: number, h: number, map: THREE.Texture) {
  const g = new THREE.Group();
  // two faces a little apart give the sheet its thickness
  const back = new THREE.Mesh(slab(w, h, 0.05, 0.1, 0.012), new THREE.MeshPhysicalMaterial({ color: "#123a94", roughness: 0.15, transparent: true, opacity: 0.26, clearcoat: 1, depthWrite: false }));
  back.position.z = -0.035;
  const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, color: new THREE.Color(1.12, 1.12, 1.12) }));
  g.add(back, front);
  return g;
}

/** An editor window that types its code out once. */
export function editor(w = 1.95, h = 1.42) {
  const { canvas, ctx, map } = sheet(w, h);
  const group = glass(w, h, map);
  let shown = -1;
  const type = (progress: number) => {
    const upTo = Math.floor(Math.min(1, progress) * LETTERS);
    if (upTo === shown) return;
    shown = upTo;
    frame(ctx, canvas.width, canvas.height, 30, 0.62);
    ["#ff7a8a", "#ffd27a", "#7df0b0"].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(42 + i * 28, 40, 8.5, 0, 7);
      ctx.fill();
    });
    ctx.font = `500 21px ${MONO}`;
    ctx.textBaseline = "middle";
    let left = upTo;
    code.forEach((line, i) => {
      const y = 92 + i * 32;
      ctx.fillStyle = "#4a62a3";
      ctx.fillText(String(i + 1).padStart(2), 26, y);
      let x = 72;
      for (const [text, color] of line) {
        if (left <= 0) return;
        const part = text.slice(0, left);
        left -= text.length;
        ctx.fillStyle = color;
        ctx.fillText(part, x, y);
        x += ctx.measureText(part).width;
      }
      if (left <= 0 && upTo < LETTERS) {
        ctx.fillStyle = "#7cc4ff";
        ctx.fillRect(x + 3, y - 12, 11, 24);
      }
    });
    map.needsUpdate = true;
  };
  return { group, type };
}

/** An empty sheet behind the editor, for depth. */
export function sheetBehind(w = 1.95, h = 1.42) {
  const { canvas, ctx, map } = sheet(w, h);
  frame(ctx, canvas.width, canvas.height, 30, 0.34);
  return glass(w, h, map);
}

const glyphs: Record<string, (c: CanvasRenderingContext2D) => void> = {
  page: (c) => { c.roundRect(-21, -18, 42, 36, 6); c.moveTo(-21, -7); c.lineTo(21, -7); c.moveTo(-6, -7); c.lineTo(-6, 18); },
  api: (c) => { c.moveTo(-9, -17); c.lineTo(-23, 0); c.lineTo(-9, 17); c.moveTo(9, -17); c.lineTo(23, 0); c.lineTo(9, 17); },
  data: (c) => { for (const y of [-15, 0, 15]) { c.moveTo(20, y); c.ellipse(0, y, 20, 7, 0, 0, y < 0 ? 6.3 : Math.PI); } c.moveTo(-20, -15); c.lineTo(-20, 15); c.moveTo(20, -15); c.lineTo(20, 15); },
  cloud: (c) => { c.moveTo(-14, 14); c.arc(-13, 4, 10, Math.PI * 0.6, Math.PI * 1.45); c.arc(1, -6, 14, Math.PI * 1.1, Math.PI * 1.85); c.arc(15, 5, 9, Math.PI * 1.5, Math.PI * 0.5); c.closePath(); },
};

/** A small tile with a technology's name and what it is for. */
export function chip(label: string, glyph: keyof typeof glyphs, color: string, family: string, w = 1.06, h = 0.44) {
  const { canvas, ctx, map } = sheet(w, h);
  frame(ctx, canvas.width, canvas.height, 26, 0.6);
  ctx.save();
  ctx.translate(58, canvas.height / 2);
  ctx.beginPath();
  glyphs[glyph](ctx);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4.5;
  ctx.lineJoin = ctx.lineCap = "round";
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "#ffffff";
  ctx.font = `650 40px ${family}`;
  ctx.textBaseline = "middle";
  ctx.fillText(label, 104, canvas.height / 2 + 2);
  map.needsUpdate = true;
  return glass(w, h, map);
}
