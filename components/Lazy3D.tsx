"use client";

import dynamic from "next/dynamic";

/* three.js only loads in the browser, after the text is already on screen. */
export const Hero3D = dynamic(() => import("./three/Hero"), { ssr: false, loading: () => <div className="studio hero-scene" /> });
export const Devices = dynamic(() => import("./three/Devices"), { ssr: false, loading: () => <div className="studio devices" /> });
export const Keyboard = dynamic(() => import("./three/Keyboard"), { ssr: false, loading: () => <div className="studio keyboard" /> });
