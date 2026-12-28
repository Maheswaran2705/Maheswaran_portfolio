"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { dispose, slab } from "./models";
import Studio, { Floor, reducedMotion } from "./Studio";

const ROW = 15; // width of a full row, in key heights
const GAP = 0.09;
const { damp, clamp } = THREE.MathUtils;

const CAP = new THREE.Color("#101a38"), LIT = new THREE.Color("#0b4fe0");
const LEGEND = new THREE.Color("#8fc0ff"), WHITE = new THREE.Color("#ffffff");

type Key = { row: number; cap: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>; ink: THREE.MeshBasicMaterial; group: THREE.Group; x: number; held: boolean; lit: number };

/** Key widths follow the words on them, then stretch to fill the row. */
function build(rows: readonly (readonly string[])[], family: string) {
  const root = new THREE.Group();
  const keys: Key[] = [];
  const measure = document.createElement("canvas").getContext("2d")!;
  measure.font = `600 100px ${family}`;

  rows.forEach((labels, row) => {
    const natural = labels.map((l) => (measure.measureText(l).width / 100) * 0.3 + 0.62);
    const spare = (ROW - GAP * (labels.length - 1) - natural.reduce((a, b) => a + b, 0)) / labels.length;
    let left = -ROW / 2;
    labels.forEach((label, i) => {
      const w = natural[i] + spare;
      const group = new THREE.Group();
      group.position.set(left + w / 2, 0.42, (row - (rows.length - 1) / 2) * 1.06);
      const cap = new THREE.Mesh(slab(w, 0.98, 0.5, 0.15, 0.085).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: CAP, roughness: 0.4, metalness: 0.15, clearcoat: 0.6, clearcoatRoughness: 0.3 }));
      cap.castShadow = cap.receiveShadow = true;

      const c = document.createElement("canvas");
      c.width = Math.round(w * 150);
      c.height = 150;
      const ctx = c.getContext("2d")!;
      ctx.font = `600 45px ${family}`;
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, c.width / 2, 76);
      const map = new THREE.CanvasTexture(c);
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 8;
      const ink = new THREE.MeshBasicMaterial({ map, transparent: true, color: LEGEND });
      const text = new THREE.Mesh(new THREE.PlaneGeometry(w, 1).rotateX(-Math.PI / 2), ink);
      text.position.y = 0.253;

      group.add(cap, text);
      root.add(group);
      const key = { row, cap, ink, group, x: left + w / 2, held: false, lit: 0 };
      cap.userData.key = key;
      keys.push(key);
      left += w + GAP;
    });
  });

  const deep = rows.length * 1.06;
  const body = new THREE.Mesh(slab(ROW + 0.75, deep + 0.7, 0.55, 0.38, 0.07).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: "#8a9ac8", metalness: 1, roughness: 0.27, clearcoat: 0.4 }));
  body.position.y = -0.02;
  body.receiveShadow = true;
  const flat = (w: number, d: number, t: number, radius: number, color: string, power: number) =>
    new THREE.Mesh(slab(w, d, t, radius, 0.01).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power) }));
  // backlight in the gaps between keys, and a light bar round the base
  const well = flat(ROW + 0.2, deep + 0.14, 0.04, 0.2, "#1c5cff", 1.35);
  well.position.y = 0.27;
  const bar = flat(ROW + 0.8, deep + 0.75, 0.05, 0.4, "#2f8bff", 1.9);
  bar.position.y = -0.2;
  root.add(body, well, bar);
  return { root, keys };
}

function Board({ rows, active, onPick }: { rows: readonly (readonly string[])[]; active: number; onPick: (row: number) => void }) {
  const { size, camera, gl, invalidate } = useThree();
  const still = useMemo(reducedMotion, []);
  const board = useMemo(() => build(rows, getComputedStyle(document.body).fontFamily), [rows]);
  const rig = useRef<THREE.Group>(null);
  const time = useRef({ now: 0, since: 0, last: active });

  useEffect(() => () => {
    board.keys.forEach((k) => k.ink.map?.dispose());
    dispose(board.root);
  }, [board]);
  useEffect(() => invalidate(), [active, invalidate]);

  useFrame((state, raw) => {
    const dt = Math.min(raw, 0.05), t = time.current;
    t.now += dt;
    if (t.last !== active) {
      t.last = active;
      t.since = t.now;
    }
    for (const k of board.keys) {
      const on = k.row === active;
      // choosing a row runs a short ripple along it
      const ripple = on && !still ? Math.max(0, 1 - Math.abs((t.now - t.since) * 26 - (k.x + ROW / 2)) / 2.4) : 0;
      const y = 0.46 - (k.held ? 0.17 : 0) - ripple * 0.17 + (on ? 0.05 : 0);
      k.group.position.y = still ? y : damp(k.group.position.y, y, 18, dt);
      k.lit = still ? +on : damp(k.lit, +on, 9, dt);
      k.cap.material.color.lerpColors(CAP, LIT, k.lit);
      k.cap.material.emissive.copy(LIT).multiplyScalar(k.lit * 0.3);
      k.ink.color.lerpColors(LEGEND, WHITE, k.lit);
    }
    const wide = size.width > 700;
    const r = rig.current!.rotation;
    const yaw = (wide ? -0.2 : 0) + (still ? 0 : state.pointer.x * 0.06), pitch = still ? 0 : -state.pointer.y * 0.04;
    r.y = still ? yaw : damp(r.y, yaw, 4, dt);
    r.x = still ? pitch : damp(r.x, pitch, 4, dt);

    const cam = camera as THREE.PerspectiveCamera;
    const half = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const distance = Math.max((wide ? 19.6 : 16.8) / 2 / (half * (size.width / size.height)), (wide ? rows.length * 1.88 : rows.length * 1.4) / 2 / half);
    const lift = wide ? 0.95 : 1.12; // how far above the keys the camera looks from, in radians
    cam.position.set(0, Math.sin(lift) * distance, Math.cos(lift) * distance);
    cam.lookAt(0, 0, wide ? 0.45 : 0.1);
  });

  const press = (o: THREE.Object3D, held: boolean) => {
    const key = o.userData.key as Key | undefined;
    if (!key) return;
    key.held = held;
    gl.domElement.style.cursor = held ? "pointer" : "";
    invalidate();
  };

  return (
    <>
      <directionalLight position={[-6, 14, 8]} intensity={1.5} color="#dfe8ff" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.03}>
        <orthographicCamera attach="shadow-camera" args={[-10, 10, 6, -6, 0.1, 40]} />
      </directionalLight>
      <pointLight position={[0, 2.4, 6]} color="#3f8bff" intensity={36} decay={2} />
    <group ref={rig}>
      <primitive
        object={board.root}
        onPointerOver={(e: { object: THREE.Object3D; stopPropagation: () => void }) => { e.stopPropagation(); press(e.object, true); }}
        onPointerOut={(e: { object: THREE.Object3D }) => press(e.object, false)}
        onClick={(e: { object: THREE.Object3D; stopPropagation: () => void }) => {
          e.stopPropagation();
          const key = e.object.userData.key as Key | undefined;
          if (key) onPick(clamp(key.row, 0, rows.length - 1));
        }}
      />
    </group>
      <Floor y={-0.32} tint="#2f7bff" reach={19} cell={1.6} mirror={0.6} />
    </>
  );
}

export default function Keyboard(props: { rows: readonly (readonly string[])[]; active: number; onPick: (row: number) => void }) {
  return (
    <Studio className="keyboard" fov={24} glow={0.5} left="#1f5cff" right="#2f8bff" label="A 3D keyboard with blue backlighting. Every key is a technology, with one row for each group of skills.">
      <Board {...props} />
    </Studio>
  );
}
