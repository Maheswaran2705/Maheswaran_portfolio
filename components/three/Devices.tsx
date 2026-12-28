"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { dispose, laptop, phone } from "./models";
import Studio, { Floor, reducedMotion, type Mood } from "./Studio";

const { damp, clamp, smootherstep } = THREE.MathUtils;
const SHOW_FOR = 6; // seconds per picture

function useTextures(urls: string[]) {
  const key = urls.join();
  const textures = useMemo(() => urls.map(() => null as THREE.Texture | null), [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const { gl, invalidate } = useThree();
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    let gone = false;
    urls.forEach((url, i) =>
      loader.load(url, (t) => {
        if (gone) return t.dispose();
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
        textures[i] = t;
        invalidate();
      })
    );
    return () => {
      gone = true;
      textures.forEach((t, i) => {
        t?.dispose();
        textures[i] = null;
      });
    };
  }, [textures, gl, invalidate]); // eslint-disable-line react-hooks/exhaustive-deps
  return textures;
}

type SceneProps = Mood & { screens: string[]; phones: string[] };

function Scene({ screens, phones, left, right }: SceneProps) {
  const { size, camera, gl, invalidate } = useThree();
  const still = useMemo(reducedMotion, []);
  const paired = phones.length > 0;
  const devices = useMemo(() => {
    const all = { laptop: laptop(), phone: phone() };
    return all;
  }, []);
  const pictures = useTextures(screens);
  const mobile = useTextures(phones);
  const rig = useRef<THREE.Group>(null);
  const s = useRef({ age: 0, held: false, turn: 0, tilt: 0, toTurn: 0, toTilt: 0, x: 0, y: 0, px: 0, py: 0 });

  useEffect(() => () => {
    [devices.laptop.group, devices.phone.group].forEach(dispose);
  }, [devices]);

  // drag to look around; it eases back when released
  useEffect(() => {
    const el = gl.domElement;
    const v = s.current;
    const down = (e: PointerEvent) => {
      v.held = true;
      v.x = e.clientX;
      v.y = e.clientY;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (v.held) {
        v.toTurn = clamp(v.toTurn + (e.clientX - v.x) * 0.009, -2.6, 2.6);
        v.toTilt = clamp(v.toTilt + (e.clientY - v.y) * 0.004, -0.35, 0.5);
        v.x = e.clientX;
        v.y = e.clientY;
      } else if (e.pointerType === "mouse") {
        const box = el.getBoundingClientRect();
        v.px = ((e.clientX - box.left) / box.width) * 2 - 1;
        v.py = ((e.clientY - box.top) / box.height) * 2 - 1;
      }
      invalidate();
    };
    const up = () => {
      v.held = false;
      v.toTurn = v.toTilt = 0;
      invalidate();
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [gl, invalidate]);

  useFrame((_, raw) => {
    const v = s.current, dt = Math.min(raw, 0.05);
    v.age += dt;
    const slot = still ? 0 : Math.floor(v.age / SHOW_FOR);
    const cycle = (list: (THREE.Texture | null)[], screen: typeof devices.laptop.screen) => {
      const t = list.length ? list[slot % list.length] : null;
      if (t) screen.show(t, still);
      screen.tick(still ? 10 : dt);
    };
    cycle(pictures, devices.laptop.screen);
    cycle(mobile, devices.phone.screen);

    devices.laptop.open(still ? 1 : 0.06 + 0.94 * smootherstep(v.age, 0.15, 1.8));
    v.turn = still ? v.toTurn : damp(v.turn, v.toTurn + (v.held ? 0 : v.px * 0.07), 4, dt);
    v.tilt = still ? v.toTilt : damp(v.tilt, v.toTilt, 4, dt);
    rig.current!.rotation.y = v.turn;

    // the devices sit to the right of the text on wide screens and below it on narrow ones
    const cam = camera as THREE.PerspectiveCamera;
    const wide = size.width > 860;
    const half = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const room = wide ? 0.58 : 0.98;
    const need = paired ? 5.9 : 5.1;
    const distance = Math.max(need / 2 / (half * (size.width / size.height) * room), (wide ? 5.4 : 8.2) / 2 / half);
    const lift = 0.2 + v.tilt * 0.5;
    cam.position.set(0, 0.75 + Math.sin(lift) * distance, Math.cos(lift) * distance);
    cam.lookAt(0, 0.95, 0);
    const fx = wide ? 0.72 : 0.5, fy = wide ? 0.53 : 0.7;
    cam.setViewOffset(size.width, size.height, (0.5 - fx) * size.width, (0.5 - fy) * size.height, size.width, size.height);
  });

  return (
    <>
      <directionalLight position={[-3, 8, 5]} intensity={1.5} color="#dfe8ff" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.02}>
        <orthographicCamera attach="shadow-camera" args={[-5, 5, 5, -5, 0.1, 25]} />
      </directionalLight>
      <pointLight position={[-3.4, 1.6, 1.8]} color={left} intensity={26} decay={2} />
      <pointLight position={[3.8, 1.8, -0.6]} color={right} intensity={24} decay={2} />
      <group ref={rig}>
        <group position={[paired ? -0.35 : 0, 0.005, 0]} rotation-y={paired ? 0.36 : -0.34}>
          <primitive object={devices.laptop.group} />
        </group>
        {paired && <primitive object={devices.phone.group} position={[1.78, 0.93, 1.05]} rotation={[-0.07, -0.3, 0]} />}
      </group>
      <Floor tint={left} />
    </>
  );
}

type Props = Partial<Mood> & { screens: string[]; phones?: string[]; label: string };

/** A laptop, and a phone when there are phone pictures, showing real screenshots. */
export default function Devices({ screens, phones = [], left = "#2f6bff", right = "#2f8bff", label }: Props) {
  return (
    <Studio
      className="devices"
      left={left}
      right={right}
      label={label}
      // eslint-disable-next-line @next/next/no-img-element
      fallback={<img src={screens[0]} alt="" />}
    >
      <Scene screens={screens} phones={phones} left={left} right={right} />
    </Studio>
  );
}
