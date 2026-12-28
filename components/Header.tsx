"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { person } from "@/lib/content";
import Icon from "./Icon";

const places = [
  ["Home", "home"],
  ["Projects", "projects"],
  ["Skills", "skills"],
  ["Experience", "experience"],
  ["About", "about"],
  ["Contact", "contact"],
] as const;

export default function Header() {
  const dialog = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const [here, setHere] = useState<string>("home");
  const [copied, setCopied] = useState("");
  const close = () => dialog.current?.close();

  // underline whichever section is on screen
  useEffect(() => {
    if (path !== "/") return setHere(path.startsWith("/projects") ? "projects" : "");
    const find = () => {
      const line = window.innerHeight * 0.4;
      const passed = places.filter(([, id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= line);
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setHere(atEnd ? "contact" : (passed.at(-1)?.[1] ?? "home"));
    };
    find();
    window.addEventListener("scroll", find, { passive: true });
    return () => window.removeEventListener("scroll", find);
  }, [path]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied("Email copied");
    } catch {
      setCopied(person.email);
    }
    setTimeout(() => setCopied(""), 2500);
  };

  return (
    <header className="header">
      <Link className="logo" href="/" aria-label={`${person.name}, home`}>M<span>.</span></Link>
      <nav className="top-nav" aria-label="Main">
        {places.map(([label, id]) => (
          <Link key={id} href={id === "home" ? "/" : `/#${id}`} aria-current={here === id ? "true" : undefined}>{label}</Link>
        ))}
      </nav>
      <button type="button" className="menu-button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>Menu</button>
      <a className="button outline small" href={person.resume} target="_blank" rel="noopener">Resume<Icon name="arrow" /></a>

      <dialog ref={dialog} className="menu" aria-label="Menu">
        <div className="menu-inner">
          <nav aria-label="Menu">
            {places.map(([label, id]) => <Link key={id} href={id === "home" ? "/" : `/#${id}`} onClick={close}>{label}</Link>)}
          </nav>
          <div className="menu-side">
            <button type="button" onClick={copy}>{copied || "Copy email address"}</button>
            <button type="button" onClick={close}>Close menu</button>
          </div>
          <span className="sr-only" role="status">{copied}</span>
        </div>
      </dialog>
    </header>
  );
}
