import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/* Every model is built in code, so there are no 3D files to download. */

function outline(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** A plate with rounded corners and softened edges, facing +z and centred. */
export function slab(w: number, h: number, t: number, r: number, bevel = 0.015) {
  const g = new THREE.ExtrudeGeometry(outline(w - bevel * 2, h - bevel * 2, Math.max(0.001, r - bevel)), {
    depth: t - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 14,
  });
  return g.translate(0, 0, -t / 2 + bevel);
}

/** A flat rounded face whose texture fills it edge to edge. */
function face(w: number, h: number, r: number) {
  const g = new THREE.ShapeGeometry(outline(w, h, r), 12);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}

const metal = (color: string, roughness = 0.26) => new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness, clearcoat: 0.35, clearcoatRoughness: 0.3 });
const matte = (color: string, roughness = 0.6) => new THREE.MeshStandardMaterial({ color, metalness: 0.05, roughness });

export type Screen = { material: THREE.ShaderMaterial; show: (texture: THREE.Texture, instantly?: boolean) => void; tick: (dt: number) => boolean };

/** A lit display that crossfades to a new picture. */
function display(): Screen {
  const material = new THREE.ShaderMaterial({
    uniforms: { a: { value: null }, b: { value: null }, mixing: { value: 1 }, on: { value: 0 } },
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: /* glsl */ `
      uniform sampler2D a, b; uniform float mixing, on; varying vec2 vUv;
      void main() {
        vec3 c = mix(texture2D(a, vUv).rgb, texture2D(b, vUv).rgb, smoothstep(0.0, 1.0, mixing));
        gl_FragColor = vec4(c * on * 0.92, 1.0);
      }`,
  });
  const u = material.uniforms;
  return {
    material,
    show(texture, instantly) {
      if (u.b.value === texture) return;
      u.a.value = u.b.value ?? texture;
      u.b.value = texture;
      u.mixing.value = instantly ? 1 : 0;
    },
    tick(dt) {
      if (u.b.value) u.on.value = Math.min(1, u.on.value + dt * 1.4);
      u.mixing.value = Math.min(1, u.mixing.value + dt * 1.5);
      return u.mixing.value < 1 || u.on.value < 1;
    },
  };
}

export function laptop() {
  const group = new THREE.Group();
  const add = <M extends THREE.Material>(g: THREE.BufferGeometry, m: M, parent: THREE.Object3D = group, shadow = true) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.castShadow = mesh.receiveShadow = shadow;
    parent.add(mesh);
    return mesh;
  };
  const W = 3.3, D = 2.25;
  const shell = metal("#8f9ab4");
  add(slab(W, D, 0.11, 0.17, 0.022).rotateX(-Math.PI / 2), shell).position.y = 0.055;

  // keyboard
  add(slab(2.86, 1.06, 0.01, 0.06, 0.002).rotateX(-Math.PI / 2), matte("#101216", 0.8)).position.set(0, 0.111, -0.33);
  const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 0.03, 1, 2, 0.012), matte("#141a30", 0.5), 5 * 14);
  // backlight showing between the keys
  const backlight = add(new THREE.PlaneGeometry(2.8, 1.0).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#1f5fd0" }), group, false);
  backlight.position.set(0, 0.1165, -0.33);
  const m = new THREE.Matrix4();
  let n = 0;
  const rows = [[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5], [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], [1.8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.75], [2.3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.3], [1, 1, 1, 1.3, 5.4, 1.3, 1, 1, 1]];
  rows.forEach((row, r) => {
    const gap = 0.028, unit = (2.78 - gap * (row.length - 1)) / row.reduce((a, b) => a + b, 0);
    let x = -1.39;
    for (const k of row) {
      const w = k * unit;
      m.makeScale(w, 1, 0.172).setPosition(x + w / 2, 0.128, -0.75 + r * 0.205);
      keys.setMatrixAt(n++, m);
      x += w + gap;
    }
  });
  keys.count = n;
  keys.receiveShadow = true;
  group.add(keys);
  add(slab(1.16, 0.66, 0.006, 0.05, 0.002).rotateX(-Math.PI / 2), metal("#a2a8b4", 0.45)).position.set(0, 0.112, 0.68);

  // lid, turning on the hinge
  const lid = new THREE.Group();
  lid.position.set(0, 0.1, -D / 2 + 0.05);
  group.add(lid);
  const H = 2.16;
  add(slab(W, H, 0.055, 0.17, 0.02), shell, lid).position.set(0, H / 2, -0.02);
  add(slab(W - 0.05, H - 0.05, 0.012, 0.15, 0.004), matte("#07080a", 0.35), lid).position.set(0, H / 2, 0.012);
  const screen = display();
  add(face(3.13, 3.13 / 1.6, 0.05), screen.material, lid, false).position.set(0, H / 2 + 0.035, 0.0195);
  add(new THREE.CylinderGeometry(0.045, 0.045, 2.5, 20).rotateZ(Math.PI / 2), matte("#15171b", 0.5)).position.set(0, 0.095, -D / 2 + 0.03);

  /** 0 is shut, 1 is open. */
  const open = (t: number) => void (lid.rotation.x = Math.PI / 2 - t * (Math.PI / 2 + 0.33));
  open(1);
  return { group, screen, open };
}

export function phone() {
  const group = new THREE.Group();
  const add = (g: THREE.BufferGeometry, m: THREE.Material, z: number, shadow = true) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.position.z = z;
    mesh.castShadow = shadow;
    group.add(mesh);
  };
  const w = 0.8, h = w * (1312 / 624);
  add(slab(w + 0.07, h + 0.07, 0.085, 0.135, 0.02), metal("#8d939f", 0.3), 0);
  add(slab(w + 0.045, h + 0.045, 0.012, 0.125, 0.004), matte("#07080a", 0.3), 0.038);
  const screen = display();
  add(face(w, h, 0.1), screen.material, 0.0455, false);
  return { group, screen };
}

export function dispose(root: THREE.Object3D) {
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.geometry.dispose();
    (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: THREE.Material) => m.dispose());
  });
}
