import Lab from '@/components/Lab';
import { Picture, Video, slotVisible, videoVisible } from '@/components/Media';
import {
  about, certificates, education, evidence, languages, person, projects, skills,
} from '@/lib/content';

export default function Home() {
  const shots = evidence.filter((e) => slotVisible(e.file));
  const others = projects.filter((p) => p.published);
  const portrait = slotVisible('portrait.jpg');
  const plug = videoVisible('plug-in');

  return (
    <>
      <a className="skip" href="#about">Skip the 3D lab</a>
      <header className="top">
        <nav aria-label="Main">
          <a href="#lab">Lab</a>
          <a href="#about">About</a>
          <a href="#skills">Skills</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main>
        <Lab />

        {shots.length > 0 && (
          <section className="evidence" aria-label="Screenshots of the real lab">
            {shots.map((s) => (
              <figure key={s.file}>
                <Picture file={s.file} alt={s.alt} />
                <figcaption>{s.caption}</figcaption>
              </figure>
            ))}
          </section>
        )}

        {others.length > 0 && (
          <section className="work">
            <h2>Other things I’ve built</h2>
            {others.map((p) => (
              <article key={p.title}>
                <div>
                  <h3>{p.link ? <a href={p.link}>{p.title}</a> : p.title}</h3>
                  <p>{p.body}</p>
                  <p className="tools">Built with {p.tools}</p>
                </div>
                <Picture file={p.image} alt="" />
              </article>
            ))}
          </section>
        )}

        {videoVisible('cables') && (
          <div className="band"><Video name="cables" /></div>
        )}

        <section className="about" id="about" data-portrait={portrait}>
          <div className="about-words">
            <h2>I build it, break it, then work out why</h2>
            {about.map((p) => <p key={p}>{p}</p>)}
            <p>{languages}</p>
          </div>
          {portrait && (
            <div className="portrait"><Picture file="portrait.jpg" alt={`Portrait of ${person.name}`} /></div>
          )}
          <div className="education">
            <h3>Education</h3>
            <dl>
              {education.map((e) => (
                <div key={e.place}>
                  <dt>{e.place}</dt>
                  <dd>{e.what}</dd>
                  <dd className="years">{e.years}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="skills" id="skills">
          <h2>The bigger the word, the better I know it</h2>
          {skills.map((g, i) => (
            <div className="skill-group" data-size={i} key={g.level}>
              <h3>{g.level}</h3>
              <ul>{g.items.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          ))}
          <div className="certificates">
            <h3>Certificates</h3>
            <ul>{certificates.map((c) => <li key={c}>{c}</li>)}</ul>
          </div>
        </section>

        <section className="contact" id="contact" data-clip={plug}>
          <div>
            <h2>This port is open</h2>
            <p>Email me about a role, a project or a question about the lab.</p>
            <a className="email" href={`mailto:${person.email}`}>{person.email}</a>
            <ul>
              {person.links.map((l) => <li key={l.href}><a href={l.href}>{l.label}</a></li>)}
            </ul>
          </div>
          {plug && <div className="plug"><Video name="plug-in" loop={false} /></div>}
        </section>
      </main>
    </>
  );
}
