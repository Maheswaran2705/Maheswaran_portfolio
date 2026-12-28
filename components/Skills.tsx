"use client";

import { useMemo, useState } from "react";
import { skills } from "@/lib/content";
import { Keyboard } from "./Lazy3D";

/** Rows on the keyboard and the groups below it light each other up. */
export default function Skills() {
  const [active, setActive] = useState(0);
  const rows = useMemo(() => skills.map((s) => s.tools), []);
  return (
    <>
      <Keyboard rows={rows} active={active} onPick={setActive} />
      <div className="groups">
        {skills.map((s, i) => (
          <div className="group" key={s.id} data-on={i === active || undefined} onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}>
            <h3><button type="button" aria-pressed={i === active} onClick={() => setActive(i)}>{s.title}</button></h3>
            <p>{s.text}</p>
            <p className="soft">{s.tools.join(", ")}</p>
          </div>
        ))}
      </div>
    </>
  );
}
