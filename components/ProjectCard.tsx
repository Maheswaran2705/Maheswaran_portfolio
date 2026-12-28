"use client";

import Image from "next/image";
import Link from "next/link";
import type { PointerEvent } from "react";
import type { Project } from "@/lib/content";

/** A card with real depth: it leans towards the pointer and the screenshot lifts off the surface. */
export default function ProjectCard({ project: p, large }: { project: Project; large?: boolean }) {
  const lean = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget, box = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - box.left}px`);
    el.style.setProperty("--y", `${e.clientY - box.top}px`);
    el.style.setProperty("--ry", `${((e.clientX - box.left) / box.width - 0.5) * (large ? 7 : 11)}deg`);
    el.style.setProperty("--rx", `${(0.5 - (e.clientY - box.top) / box.height) * (large ? 6 : 9)}deg`);
  };
  const rest = (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.style.removeProperty("--ry");
    e.currentTarget.style.removeProperty("--rx");
  };
  return (
    <li className={`card${large ? " is-large" : ""}`} onPointerMove={lean} onPointerLeave={rest}>
      <Link href={`/projects/${p.slug}`} className="card-face">
        <span className="card-text">
          <strong>{p.name}</strong>
          <span>{p.kind}</span>
          <span className="card-tools">{p.tools.slice(0, large ? 6 : 3).map((t) => <span key={t}>{t}</span>)}</span>
        </span>
        <Image src={p.images[0]} alt="" width={1280} height={800} sizes={large ? "(max-width: 760px) 90vw, 760px" : "(max-width: 760px) 90vw, 380px"} />
      </Link>
    </li>
  );
}
