import Footer from "@/components/Footer";
import Icon from "@/components/Icon";
import { Hero3D } from "@/components/Lazy3D";
import Image from "next/image";
import ProjectCard from "@/components/ProjectCard";
import Skills from "@/components/Skills";
import { about, certificates, education, experience, moreProjects, person, projects, siteUrl, skills, stats } from "@/lib/content";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  mainEntity: {
    "@type": "Person",
    name: person.name,
    jobTitle: person.role,
    url: siteUrl,
    email: `mailto:${person.email}`,
    address: { "@type": "PostalAddress", addressLocality: person.city, addressCountry: "IN" },
    worksFor: { "@type": "Organization", name: "MakeMyStay Realty", url: "https://makemystay.ai" },
    alumniOf: { "@type": "CollegeOrUniversity", name: education.school },
    knowsAbout: skills.flatMap((s) => [...s.tools]),
    sameAs: person.links.map((l) => l.href),
  },
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <main>
        <section className="hero" id="home" aria-labelledby="hero-title">
          <Hero3D />
          <div className="hero-text">
            <p className="hello">Hey, I’m <strong>{person.name}</strong></p>
            <h1 id="hero-title">
              Full Stack Developer Building Scalable{" "}
              <em>
                Web Products
                <svg viewBox="0 0 300 22" aria-hidden="true"><path d="M4 17C70 5 180 1 296 6" /></svg>
              </em>
            </h1>
            <p className="intro">{person.intro}</p>
            <div className="actions">
              <a className="button" href="#projects">View Projects<Icon name="arrow" /></a>
              <a className="button outline" href={person.resume} download><Icon name="download" />Download Resume</a>
            </div>
            <dl className="stats">
              {stats.map((x) => <div key={x.label}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}
            </dl>
          </div>
        </section>

        <section className="band" id="projects" aria-labelledby="projects-title">
          <h2 id="projects-title">Projects</h2>
          <p className="lead">Company platforms, a mobile app, client websites and APIs. Open one to see what I built.</p>
          <ul className="cards">
            {projects.map((p, i) => <ProjectCard key={p.slug} project={p} large={i === 0} />)}
          </ul>
          <ul className="more">
            {moreProjects.map((p) => (
              <li key={p.name}>
                <a className="text-link" href={p.href} target="_blank" rel="noopener">{p.name}</a>
                <span>{p.text}</span>
                <span className="soft">{p.tools}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="band" id="skills" aria-labelledby="skills-title">
          <h2 id="skills-title">Skills</h2>
          <p className="lead">Every key is something I work with. Pick a group to light up its row.</p>
          <Skills />
        </section>

        <section className="band" id="experience" aria-labelledby="experience-title">
          <h2 id="experience-title">Experience</h2>
          <div className="jobs">
            {experience.map((job) => (
              <article className="job" key={job.company}>
                <div>
                  <h3>{job.company}</h3>
                  <p className="soft">{job.place}</p>
                </div>
                <div>
                  {job.roles.map((r) => (
                    <p className="role" key={r.title}><strong>{r.title}</strong><span className="soft">{r.dates}</span></p>
                  ))}
                  <ul className="points">{job.points.map((t) => <li key={t}>{t}</li>)}</ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="band" id="about" aria-labelledby="about-title">
          <h2 id="about-title">About</h2>
          <div className="about">
            <div className="portrait"><Image src="/portrait.webp" alt="Cartoon portrait of Maheswaran" width={832} height={1088} sizes="(max-width: 860px) 70vw, 380px" /></div>
            <div>
              {about.map((t) => <p className="about-text" key={t}>{t}</p>)}
              <h3>Education</h3>
              <p><strong>{education.degree}</strong></p>
              <p className="soft">{education.school}</p>
              <p className="soft">{education.detail}</p>
              <h3>Certificates and courses</h3>
              <ul className="certs">
                {certificates.map((c) => <li key={c.name}><strong>{c.name}</strong> <span className="soft">{c.by}</span></li>)}
              </ul>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
