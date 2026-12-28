import { person } from "@/lib/content";
import Icon from "./Icon";

export default function Footer() {
  return (
    <footer className="contact" id="contact">
      <div className="contact-panel">
        <h2>Let’s build something <em>together</em></h2>
        <p>Tell me about the role or the product, and I’ll get back to you.</p>
        <a className="button large" href={`mailto:${person.email}`}>{person.email}<Icon name="arrow" /></a>
        <ul className="links">
          {person.links.map((l) => <li key={l.label}><a className="text-link" href={l.href} target="_blank" rel="me noopener">{l.label}</a></li>)}
          <li><a className="text-link" href={person.resume} download>Resume (PDF)</a></li>
        </ul>
      </div>
    </footer>
  );
}
