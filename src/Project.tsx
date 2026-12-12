import { useEffect } from 'react'
import { person, shown, type Project as P } from './content/site'

/* A project's own page: title and outcome, a Try it live button, the quick facts, a short looping clip of the main flow,
   and what it does. Everything comes from the project's entry in site.ts (study), which cites its source. */
const HOME = './index.html'
const CLIPS = `${import.meta.env.BASE_URL}clips/`
const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

const host = (url: string) => new URL(url).hostname

export default function Project({ slug }: { slug: string }) {
  const p = shown.find(x => x.slug === slug) as P & { study: NonNullable<P['study']> }
  const order = shown.filter(x => x.main).sort((a, b) => a.main! - b.main!)
  const next = order[(order.findIndex(x => x.slug === slug) + 1) % order.length]

  useEffect(() => {
    const nav = document.querySelector<HTMLElement>('.nav')
    const on = () => { document.documentElement.toggleAttribute('data-stuck', scrollY > 30); nav?.style.setProperty('--grid-y', `${-(scrollY % 24)}px`) }
    on(); addEventListener('scroll', on, { passive: true }); return () => removeEventListener('scroll', on)
  }, [])

  const s = p.study
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="nav">
        <a className="me" href={HOME}>{person.name}</a>
        <nav aria-label="Main"><ul>
          <li><a href={`${HOME}#work`}>Work</a></li>
          <li><a href={`${HOME}#about`}>About</a></li>
          <li><a href={person.resume} target="_blank" rel="noopener">Résumé<span className="sr-only"> (PDF, opens in a new tab)</span></a></li>
          <li><a className="nav-cta" href={`${HOME}#contact`}>
            <svg className="cta-loop" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path pathLength={1} d="M58 9C104 1 176 4 192 25 204 42 158 57 98 56 42 55 6 47 8 31 10 16 52 7 128 6" /></svg>
            Come say hi<span className="sr-only"> (contact)</span> <span className="cta-arrow" aria-hidden="true">→</span></a></li>
        </ul></nav>
      </header>

      <main id="main" className="cs pj" style={{ '--tint': p.tint } as React.CSSProperties}>
        <header className="pj-hero">
          <a className="cs-back" href={`${HOME}#project-${p.slug}`}><span aria-hidden="true">←</span> back to the work</a>
          <p className="pj-kind">{p.kind}</p>
          <h1>{p.title}</h1>
          <p className="cs-lead">{s.outcome}</p>
          <div className="hero-cta">
            {p.live && <a className="btn" href={p.live} target="_blank" rel="noopener">Try it live <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a>}
            {p.repo && <a className="btn-quiet" href={p.repo} target="_blank" rel="noopener">See the code on GitHub<span className="sr-only"> (opens in a new tab)</span></a>}
          </div>
          {s.note && <p className="pj-note"><span aria-hidden="true">✎ </span>{s.note}</p>}
        </header>

        <dl className="cs-facts">
          <div><dt>My role</dt><dd>{s.facts.role}</dd></div>
          <div><dt>When</dt><dd>{s.facts.when}</dd></div>
          <div><dt>Built with</dt><dd>{s.facts.built}</dd></div>
          <div><dt>Context</dt><dd>{s.facts.context}</dd></div>
        </dl>

        <figure className="pj-clip">
          <div className="pj-window">
            <div className="pj-bar" aria-hidden="true"><i /><i /><i />{p.live && <span>{host(p.live)}</span>}</div>
            <video src={`${CLIPS}${p.slug}-flow.webm`} poster={`${CLIPS}${p.slug}-flow-960.webp`} width={960} height={600}
              muted loop playsInline preload={reduce ? 'none' : 'auto'} autoPlay={!reduce} controls={reduce}
              aria-label={`Screen recording of ${p.title}: ${s.flow}`} />
          </div>
          <figcaption>{s.flow}</figcaption>
        </figure>

        <section className="cs-sec pj-does" aria-labelledby="does">
          <h2 className="sec-title" id="does"><span>What it does</span></h2>
          <ol>{s.does.map(d => <li key={d}>{d}</li>)}</ol>
          {p.live && <p className="pj-again"><a className="btn" href={p.live} target="_blank" rel="noopener">Try it live <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a></p>}
        </section>

        <nav className="cs-end" aria-label="More">
          <a href={next.caseStudy ?? `${HOME}#project-${next.slug}`}>Next: {next.title} <span aria-hidden="true">→</span></a>
          <a href={`${HOME}#contact`}>Come say hi <span aria-hidden="true">→</span></a>
        </nav>
      </main>
      <footer className="foot"><span>© {new Date().getFullYear()} {person.name}</span><a href="#main">Back to top ↑</a></footer>
    </>
  )
}
