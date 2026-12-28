"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { dispose } from "./models";
import { chip, editor, sheetBehind } from "./panels";
import Studio, { reducedMotion } from "./Studio";

const { damp, smootherstep, clamp } = THREE.MathUtils;
const TALL = 8.4, WIDE = TALL * (1083 / 1452); // character size in world units
const CAMERA = 12, FOV = 30;
const VIEW = 2 * CAMERA * Math.tan(THREE.MathUtils.degToRad(FOV / 2)); // visible height

/**
 * The character is one picture given real volume by a depth map, then brought to life in the
 * shader: he breathes, types, blinks and turns his head slightly towards the pointer.
 */
const characterShader = {
  vertexShader: /* glsl */ `
    uniform sampler2D depth; uniform float time; uniform vec2 look;
    varying vec2 vUv;
    float near(vec2 p, vec2 c, float r) { vec2 d = p - c; return exp(-dot(d, d) / (r * r)); }
    void main() {
      vUv = uv;
      vec2 p = vec2(uv.x * 1083.0, (1.0 - uv.y) * 1452.0);
      vec3 q = position;
      q.z += texture2D(depth, uv).r * 1.5;
      float upper = 1.0 - smoothstep(560.0, 900.0, p.y);
      float head = 1.0 - smoothstep(440.0, 590.0, p.y);
      q.y += upper * sin(time * 1.5) * 0.014;
      q.x += head * (look.x * 0.045 + sin(time * 0.7) * 0.006);
      q.y -= head * look.y * 0.02;
      q.y += near(p, vec2(515.0, 815.0), 38.0) * sin(time * 11.0) * 0.013;
      q.y += near(p, vec2(590.0, 845.0), 42.0) * sin(time * 13.0 + 1.7) * 0.012;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D map; uniform float blink, show;
    varying vec2 vUv;
    vec4 at(vec2 p) { return texture2D(map, vec2(p.x / 1083.0, 1.0 - p.y / 1452.0)); }
    void lid(vec2 p, vec2 c, vec2 r, vec2 skin, inout vec3 color) {
      vec2 d = (p - c) / r;
      if (abs(d.x) >= 1.0) return;
      float arc = sqrt(1.0 - d.x * d.x) * r.y;
      float edge = mix(c.y - arc, c.y + arc, blink);
      if (p.y > c.y - arc - 1.5 && p.y < edge) color = at(vec2(mix(skin.x, p.x, 0.35), skin.y)).rgb * mix(1.0, 0.9, (p.y - c.y + arc) / (2.0 * arc + 0.01));
      color = mix(color, vec3(0.012, 0.007, 0.006), smoothstep(2.6, 0.8, abs(p.y - edge)) * step(0.05, blink));
    }
    void main() {
      vec4 c = texture2D(map, vUv);
      vec2 p = vec2(vUv.x * 1083.0, (1.0 - vUv.y) * 1452.0);
      if (blink > 0.01) {
        lid(p, vec2(715.5, 358.0), vec2(26.5, 27.0), vec2(712.0, 327.0), c.rgb);
        lid(p, vec2(656.0, 357.5), vec2(8.0, 19.0), vec2(663.0, 330.0), c.rgb);
      }
      gl_FragColor = vec4(c.rgb * 1.1, c.a * show);
    }`,
};

const ringShader = {
  vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: /* glsl */ `
    uniform float time, draw; varying vec2 vUv;
    void main() {
      float a = vUv.x * 6.28318;
      float bright = pow(0.5 + 0.5 * cos(a - 1.95 + sin(time * 0.25) * 0.35), 3.0);
      float drawn = smoothstep(0.0, 0.04, draw * 1.05 - fract(vUv.x + 0.12));
      if (drawn < 0.002) discard;
      vec3 c = mix(vec3(0.02, 0.13, 0.85), vec3(0.25, 0.85, 1.0), bright);
      gl_FragColor = vec4(c * (0.35 + bright * 4.2) * drawn, 1.0);
    }`,
};

function Scene() {
  const { size, camera, invalidate } = useThree();
  const still = useMemo(reducedMotion, []);
  const [map, depth] = useLoader(THREE.TextureLoader, ["/avatar.webp", "/depth.png"]);
  const set = useRef<THREE.Group>(null);
  const live = useRef({ age: 0, x: 0, y: 0, px: 0, py: 0, scroll: 0, next: 3.2 });

  const parts = useMemo(() => {
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    const family = getComputedStyle(document.body).fontFamily;
    const person = new THREE.Mesh(
      new THREE.PlaneGeometry(WIDE, TALL, 180, 242),
      new THREE.ShaderMaterial({ ...characterShader, transparent: true, depthWrite: false, uniforms: { map: { value: map }, depth: { value: depth }, time: { value: 0 }, blink: { value: 0 }, show: { value: 0 }, look: { value: new THREE.Vector2() } } })
    );
    person.position.y = -1.21;
    person.renderOrder = 5;
    person.frustumCulled = false;

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.72, 0.021, 12, 220),
      new THREE.ShaderMaterial({ ...ringShader, uniforms: { time: { value: 0 }, draw: { value: 0 } } })
    );
    ring.position.set(1.05, 0.15, -1.2);

    const window1 = editor();
    const behind = sheetBehind();
    const chips = [chip("Next.js", "page", "#ffffff", family), chip("FastAPI", "api", "#3fe0b4", family), chip("MySQL", "data", "#5cb8ff", family), chip("AWS", "cloud", "#ffab4a", family)];
    // where each panel rests, and how far forward it stands
    const rest = [
      { object: behind, at: [-2.02, 0.62, -0.75], turn: 0.34 },
      { object: window1.group, at: [-1.78, 0.88, -0.1], turn: 0.34 },
      ...chips.map((object, i) => ({ object, at: [-0.36 - i * 0.045, 1.98 - i * 0.56, 0.75 + (i % 2) * 0.14], turn: 0.3 })),
    ];
    rest.forEach(({ object }, i) => object.children.forEach((part, j) => (part.renderOrder = 10 + i * 2 + j)));
    return { person, ring, window1, rest };
  }, [map, depth]);

  useEffect(() => () => {
    dispose(parts.person);
    dispose(parts.ring);
    parts.rest.forEach((r) => dispose(r.object));
  }, [parts]);

  useEffect(() => {
    const v = live.current;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      v.px = (e.clientX / window.innerWidth) * 2 - 1;
      v.py = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    invalidate();
    return () => window.removeEventListener("pointermove", move);
  }, [invalidate]);

  useFrame((_, raw) => {
    const v = live.current, dt = Math.min(raw, 0.05);
    v.age += dt;
    const t = still ? 0 : v.age;
    const enter = (from: number, long: number) => (still ? 1 : smootherstep(v.age, from, from + long));
    v.x = still ? 0 : damp(v.x, v.px, 3, dt);
    v.y = still ? 0 : damp(v.y, v.py, 3, dt);
    v.scroll = still ? 0 : damp(v.scroll, clamp(window.scrollY / window.innerHeight, 0, 1), 7, dt);

    const u = parts.person.material.uniforms;
    u.time.value = t;
    u.show.value = enter(0, 0.9);
    u.look.value.set(v.x, v.y);
    if (!still && v.age > v.next + 0.26) v.next = v.age + 2.4 + Math.random() * 3.2;
    const b = (v.age - v.next) / 0.26;
    u.blink.value = !still && b > 0 && b < 1 ? Math.sin(b * Math.PI) : 0;

    const ring = parts.ring.material.uniforms;
    ring.time.value = t;
    ring.draw.value = enter(0.3, 1.6);

    parts.rest.forEach(({ object, at, turn }, i) => {
      const k = enter(0.55 + i * 0.13, 1.0);
      const float = still ? 0 : Math.sin(v.age * 0.8 + i * 1.3) * 0.035;
      object.position.set(at[0] - v.scroll * (0.5 + i * 0.12), at[1] + float + v.scroll * (0.2 + i * 0.1), at[2] - (1 - k) * 2.4 + v.scroll * 1.6);
      object.rotation.set(0.02 - v.scroll * 0.25, turn + (1 - k) * 0.9 + v.scroll * 0.35, 0.05);
      object.scale.setScalar(Math.max(0.001, k));
    });
    parts.window1.type(still ? 1 : (v.age - 1.5) / 5.5);

    // wide: anchored to the right edge. narrow: standing at the bottom, under the text
    const wide = size.width > 860;
    const across = VIEW * (size.width / size.height);
    const scale = wide ? Math.min(1, across / 10.1) : Math.min((across * 1.03) / WIDE, ((740 / size.height) * VIEW) / 6.9);
    const g = set.current!;
    g.scale.setScalar(scale);
    g.position.set(wide ? across / 2 - 3.03 * scale : 0.06, wide ? -(1 - scale) * 1.1 : -VIEW / 2 + 4.0 * scale, 0);
    g.rotation.set(v.y * 0.035, v.x * 0.13, 0);

    const cam = camera as THREE.PerspectiveCamera;
    cam.position.set(v.x * 0.35, -v.y * 0.18 - v.scroll * 0.7, CAMERA - v.scroll * 1.1);
    cam.lookAt(v.x * 0.06, -v.scroll * 0.7, 0);
  });

  return (
    <>
      <ambientLight intensity={1.2} />
      <group ref={set}>
        <primitive object={parts.ring} />
        {parts.rest.map((r, i) => <primitive key={i} object={r.object} />)}
        <primitive object={parts.person} />
      </group>
    </>
  );
}

export default function Hero() {
  return (
    <Studio
      className="hero-scene"
      fov={FOV}
      glow={0.62}
      left="#0a2fae"
      right="#1c6dff"
      label="A 3D illustration of me working on a laptop, with panels for code, Next.js, FastAPI, MySQL and AWS floating beside me."
      // eslint-disable-next-line @next/next/no-img-element
      fallback={<img src="/avatar.webp" alt="" />}
    >
      <Scene />
    </Studio>
  );
}
