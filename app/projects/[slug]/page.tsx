import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Architecture from "@/components/Architecture";
import Icon from "@/components/Icon";
import Footer from "@/components/Footer";
import { Devices } from "@/components/Lazy3D";
import { projects } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  const title = `${p.name}: ${p.kind}`;
  return { title, description: p.text, alternates: { canonical: `/projects/${slug}` }, openGraph: { title, description: p.text, url: `/projects/${slug}`, images: [{ url: p.images[0], width: 1280, height: 800 }] } };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const at = projects.findIndex((x) => x.slug === slug);
  if (at < 0) notFound();
  const p = projects[at], next = projects[(at + 1) % projects.length];

  return (
    <>
      <main>
        <section className="hero is-project" aria-labelledby="project-title">
          <div className="hero-text">
            <Link className="text-link" href="/#projects">All projects</Link>
            <h1 id="project-title">{p.name}</h1>
            <p className="kind">{p.kind}</p>
            <p>{p.text}</p>
            {p.note && <p className="note">{p.note}</p>}
            {(p.live || p.code || p.stores) && (
              <div className="actions">
                {p.live && <a className="button" href={p.live} target="_blank" rel="noopener">Visit site<Icon name="arrow" /></a>}
                {p.stores?.map((x, i) => <a key={x.label} className={i ? "button outline" : "button"} href={x.href} target="_blank" rel="noopener">{x.label}<Icon name="arrow" /></a>)}
                {p.code && <a className={p.live ? "button outline" : "button"} href={p.code} target="_blank" rel="noopener">View code<Icon name="arrow" /></a>}
              </div>
            )}
          </div>
          <Devices screens={p.images} phones={p.phone ? [p.phone] : []} label={`A 3D ${p.phone ? "laptop and phone" : "laptop"} showing ${p.name}. Drag to turn it.`} />
        </section>

        <section className="band detail">
          <div>
            <h2>{p.team ? "What we built" : p.stores ? "What I worked on" : "What I built"}</h2>
            <ul className="points">{p.built.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
          <div>
            <h2>Tools</h2>
            <ul className="tools">{p.tools.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        </section>

        {p.slug === "makemystay" && <section className="band"><h2>How it works</h2><Architecture /></section>}

        <section className="band">
          <h2>Screens</h2>
          <div className={`gallery${p.phone ? " has-phone" : ""}`}>
            {p.images.map((src, i) => <Image key={src} src={src} alt={`${p.name}, ${i ? `screen ${i + 1}` : "main screen"}`} width={1280} height={800} sizes="(max-width: 760px) 92vw, 1160px" />)}
            {p.phone && <Image className="is-phone" src={p.phone} alt={`${p.name} on a phone`} width={624} height={1312} sizes="(max-width: 760px) 60vw, 340px" />}
          </div>
        </section>

        <p className="band next"><span className="soft">Next project</span><Link href={`/projects/${next.slug}`}>{next.name}</Link></p>
      </main>
      <Footer />
    </>
  );
}
