"use client";

import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { Reflector } from "three/addons/objects/Reflector.js";

export type Mood = { left: string; right: string };
export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const hasWebGL = () => {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
};

/** Studio light panels, baked into a reflection map. This is what gives the metal its colour. */
function LightRig({ left, right }: Mood) {
  const { gl, scene, invalidate } = useThree();
  useEffect(() => {
    const room = new THREE.Scene();
    room.background = new THREE.Color("#04060f");
    const panel = (color: string, power: number, at: [number, number, number], w: number, h: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
      m.position.set(...at);
      m.lookAt(0, 0, 0);
      room.add(m);
    };
    panel("#dfe8ff", 7, [0, 6, 1], 5, 2.4);
    panel(left, 13, [-6, 1.5, 1], 1.6, 6);
    panel(left, 5, [-3, 2, -6], 5, 2);
    panel(right, 12, [6, 1.2, -1.5], 1.4, 5);
    panel(right, 4, [4, 3, 5], 2.5, 1.2);
    const maker = new THREE.PMREMGenerator(gl);
    const map = maker.fromScene(room, 0.02);
    scene.environment = map.texture;
    invalidate();
    return () => {
      scene.environment = null;
      map.dispose();
      maker.dispose();
      room.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
    };
  }, [gl, scene, left, right, invalidate]);
  return null;
}

/** Two pools of coloured light behind everything, with fine noise so the gradient never bands. */
function Backdrop({ left, right }: Mood) {
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        uniforms: { a: { value: new THREE.Color(left) }, b: { value: new THREE.Color(right) }, size: { value: new THREE.Vector2() } },
        vertexShader: "void main() { gl_Position = vec4(position.xy, 1.0, 1.0); }",
        fragmentShader: /* glsl */ `
          uniform vec3 a, b; uniform vec2 size;
          float noise(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
          void main() {
            vec2 p = gl_FragCoord.xy / size;
            float wide = min(size.x / size.y, 1.8);
            float l = exp(-dot((p - vec2(0.56, 0.60)) * vec2(wide, 1.25), (p - vec2(0.56, 0.60)) * vec2(wide, 1.25)) * 4.2);
            float r = exp(-dot((p - vec2(1.0, 0.52)) * vec2(wide, 1.2), (p - vec2(1.0, 0.52)) * vec2(wide, 1.2)) * 6.5);
            vec3 c = vec3(0.0021, 0.0032, 0.0112) + a * l * 0.20 + b * r * 0.17;
            gl_FragColor = vec4(c + (noise(gl_FragCoord.xy) - 0.5) * 0.0035, 1.0);
          }`,
      }),
    [left, right]
  );
  useEffect(() => void material.uniforms.size.value.set(size.width * dpr, size.height * dpr), [material, size, dpr]);
  useEffect(() => () => material.dispose(), [material]);
  return (
    <mesh material={material} renderOrder={-10} frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}

/** A polished floor: a real mirror render, softened, under a thin measured grid. */
export function Floor({ y = 0, tint, reach = 9, cell = 0.8, mirror = 0.5 }: { y?: number; tint: string; reach?: number; cell?: number; mirror?: number }) {
  const floor = useMemo(() => {
    const f = new Reflector(new THREE.PlaneGeometry(60, 60), {
      textureWidth: 1024,
      textureHeight: 1024,
      multisample: 4,
      clipBias: 0.002,
      shader: {
        name: "TechFloor",
        uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, tint: { value: new THREE.Color(tint) }, reach: { value: reach }, cell: { value: cell }, mirror: { value: mirror } },
        vertexShader: /* glsl */ `
          uniform mat4 textureMatrix; varying vec4 vUv; varying vec2 vAt;
          void main() { vUv = textureMatrix * vec4(position, 1.0); vAt = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          uniform sampler2D tDiffuse; uniform vec3 tint; uniform float reach, cell, mirror;
          varying vec4 vUv; varying vec2 vAt;
          void main() {
            vec2 uv = vUv.xy / vUv.w;
            vec3 seen = vec3(0.0);
            float total = 0.0;
            for (int i = 0; i < 16; i++) {
              float n = float(i), q = sqrt((n + 0.5) / 16.0), t = n * 2.39996;
              float w = 1.0 - q * 0.6;
              seen += min(texture2D(tDiffuse, uv + vec2(cos(t), sin(t)) * q * 0.0085).rgb, vec3(1.6)) * w;
              total += w;
            }
            seen /= total;
            float away = length(vAt) / reach;
            float fade = 1.0 - smoothstep(0.25, 1.0, away);
            vec2 g = vAt / cell, wide = fwidth(g);
            vec2 line = 1.0 - smoothstep(vec2(0.0), wide * 1.4, abs(fract(g - 0.5) - 0.5));
            float grid = max(line.x, line.y) * (1.0 - clamp(max(wide.x, wide.y) * 2.5, 0.0, 1.0));
            vec3 c = vec3(0.003, 0.005, 0.016) + seen * mirror + tint * grid * 0.16 * fade;
            gl_FragColor = vec4(c, fade * 0.92);
          }`,
      },
    });
    const m = f.material as THREE.ShaderMaterial;
    m.transparent = true;
    m.depthWrite = false;
    f.rotation.x = -Math.PI / 2;
    f.renderOrder = -5;
    return f;
  }, [tint, reach, cell, mirror]);
  useEffect(() => () => {
    floor.geometry.dispose();
    floor.dispose();
  }, [floor]);
  return <primitive object={floor} position-y={y} />;
}

/** Only light brighter than white glows, so screens and text stay crisp. */
function Glow({ strength }: { strength: number }) {
  const { gl, scene, camera, size } = useThree();
  const composer = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    const c = new EffectComposer(gl, target);
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), strength, 0.55, 1.0));
    c.addPass(new OutputPass());
    return c;
  }, [gl, scene, camera, strength]);
  useEffect(() => {
    composer.setPixelRatio(gl.getPixelRatio());
    composer.setSize(size.width, size.height);
  }, [composer, gl, size]);
  useEffect(() => () => {
    composer.passes.forEach((p) => p.dispose());
    composer.dispose();
  }, [composer]);
  useFrame(() => composer.render(), 1);
  return null;
}

type Props = Mood & { children: ReactNode; fallback?: ReactNode; className?: string; glow?: number; fov?: number; label: string };

/** A lit, graded 3D stage that only renders while it is on screen. */
export default function Studio({ children, fallback, className = "", glow = 0.55, fov = 26, label, left, right }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"wait" | "3d" | "flat">("wait");
  const [visible, setVisible] = useState(false);
  const still = useMemo(() => typeof window !== "undefined" && reducedMotion(), []);

  useEffect(() => {
    if (!hasWebGL()) return setMode("flat");
    const seen = new IntersectionObserver(([e]) => {
      setVisible(e.isIntersecting);
      if (e.isIntersecting) setMode("3d");
    }, { rootMargin: "150px" });
    seen.observe(box.current!);
    return () => seen.disconnect();
  }, []);

  return (
    <div ref={box} className={`studio ${className}`} role="img" aria-label={label}>
      {mode === "flat" && fallback}
      {mode === "3d" && (
        <Canvas
          shadows="percentage"
          dpr={[1, 1.75]}
          camera={{ position: [0, 2.6, 9], fov, near: 0.1, far: 90 }}
          frameloop={still ? "demand" : visible ? "always" : "never"}
          gl={{ antialias: false, powerPreference: "high-performance" }}
          onCreated={({ gl }) => void (gl.toneMapping = THREE.NeutralToneMapping)}
        >
          <LightRig left={left} right={right} />
          <Backdrop left={left} right={right} />
          <Suspense fallback={null}>{children}</Suspense>
          <Glow strength={glow} />
        </Canvas>
      )}
    </div>
  );
}
