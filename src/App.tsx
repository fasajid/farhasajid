import { useEffect, useState } from 'react'
import Bag from './Bag'
import Hall from './Hall'
import Stickers from './Stickers'
import { person } from './content/site'

const NAV = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'resume', label: 'Résumé', href: person.resume },
  { id: 'contact', label: 'Contact', cta: true },
]

/* Which section is on screen, for the nav's current marker: the last section whose top has passed
   40% of the way down the screen; at the very bottom of the page, the last section */
function useCurrent(ids: string[]) {
  const [cur, setCur] = useState('')
  useEffect(() => {
    let raf = 0
    const check = () => {
      raf = 0
      const line = innerHeight * 0.4
      let found = ''
      for (const id of ids) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= line) found = id }
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) found = ids[ids.length - 1]
      setCur(found)
    }
    const queue = () => { if (!raf) raf = requestAnimationFrame(check) }
    check()
    addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue)
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', queue); removeEventListener('resize', queue) }
  }, [ids])
  return cur
}
const SECTIONS = ['about', 'work', 'contact']

/* the email, as a taped address label: easy to read, one tap to write, one tap to copy */
function MailLabel() {
  const [copied, setCopied] = useState(false)
  const [user, domain] = person.email.split('@')
  const copy = async () => {
    try { await navigator.clipboard.writeText(person.email); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { /* no clipboard: the link still works */ }
  }
  return (
    <div className="c-label">
      <span className="c-label-to" aria-hidden="true">write to me at</span>
      <a className="c-mail" href={`mailto:${person.email}`}>{user}<span className="c-at">@</span><wbr />{domain}</a>
      <button type="button" className="c-copy" onClick={copy}>{copied ? 'Copied ✓' : 'Copy email'}</button>
      <span className="sr-only" aria-live="polite">{copied ? 'Email copied' : ''}</span>
    </div>
  )
}

export default function App() {
  const cur = useCurrent(SECTIONS)
  // arriving at a section from another page (index.html#contact): the browser looks for it before it exists
  useEffect(() => {
    const id = location.hash.slice(1)
    if (!id) return
    const land = () => document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' })
    land()
    let live = true
    document.fonts.ready.then(() => requestAnimationFrame(() => { if (live) land() }))
    return () => { live = false }
  }, [])
  // once the nav sticks (past the spiral binding), it gets a paper backing that fades into the page
  useEffect(() => {
    const nav = document.querySelector<HTMLElement>('.nav')
    const on = () => {
      document.documentElement.toggleAttribute('data-stuck', scrollY > 30)
      nav?.style.setProperty('--grid-y', `${-(scrollY % 24)}px`)   // keep the nav's grid lined up with the page's
    }
    on(); addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="nav">
        <a className="me" href="#about">{person.name}</a>
        <nav aria-label="Main">
          <ul>
            {NAV.map(n => (
              <li key={n.id}>
                {n.href
                  ? <a href={n.href} target="_blank" rel="noopener">{n.label}<span className="sr-only"> (PDF, opens in a new tab)</span></a>
                  : 'cta' in n
                    ? <a className="nav-cta" href={`#${n.id}`} aria-current={cur === n.id ? 'true' : undefined}>
                        <svg className="cta-loop" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path pathLength={1} d="M58 9C104 1 176 4 192 25 204 42 158 57 98 56 42 55 6 47 8 31 10 16 52 7 128 6" /></svg>
                        Come say hi<span className="sr-only"> (contact)</span> <span className="cta-arrow" aria-hidden="true">→</span>
                      </a>
                    : <a href={`#${n.id}`} aria-current={cur === n.id ? 'true' : undefined}>{n.label}</a>}
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main id="main">
        <section className="hero" id="about" aria-labelledby="hero-title">
          <Bag>
            <h1 id="hero-title" className="hero-name">
              <span>A bag full of ideas.</span> <span>A mind full of possibilities.</span>
            </h1>
            <p className="hero-role">{person.positioning}</p>
            <p className="hero-open"><span className="cal" role="img" aria-label={`Available from ${person.startMonth} ${person.startYear}`}><b aria-hidden="true">{person.startMonth}</b><span aria-hidden="true">{person.startYear}</span></span>{person.openTo}</p>
            <div className="hero-cta">
              <a className="btn" href="#work">Explore my work <span aria-hidden="true">→</span></a>
              <a className="btn-quiet" href={person.resume} target="_blank" rel="noopener">Résumé<span className="sr-only"> (PDF, opens in a new tab)</span></a>
            </div>
          </Bag>
        </section>

        <Stickers />

        <section className="work" id="work" aria-labelledby="work-title" tabIndex={-1}>
          <Hall />
        </section>

        <section className="contact" id="contact" aria-labelledby="contact-title" tabIndex={-1}>
          <div className="c-text">
          <h2 id="contact-title" className="sec-title"><span>Ready when you are.</span></h2>
          <p className="c-open">{person.openTo}</p>
          <MailLabel />
          <ul className="c-links">
            <li><a href={person.linkedin} target="_blank" rel="noopener">LinkedIn</a></li>
            <li><a href={person.github} target="_blank" rel="noopener">GitHub</a></li>
            <li><a href={person.resume} target="_blank" rel="noopener">Résumé<span className="sr-only"> (PDF, opens in a new tab)</span></a></li>
          </ul>
          </div>
          {/* the keys from the bag, left out on the page */}
          <div className="c-art" aria-hidden="true">
            <img className="c-keys" src={`${import.meta.env.BASE_URL}art/keys-760.webp`} srcSet={`${import.meta.env.BASE_URL}art/keys-420.webp 420w, ${import.meta.env.BASE_URL}art/keys-760.webp 760w`} sizes="(max-width:860px) 55vw, 260px" width={960} height={871} alt="" loading="lazy" decoding="async" />
          </div>
        </section>
      </main>

      <footer className="foot"><span>© {new Date().getFullYear()} {person.name}</span><a href="#about">Back to top ↑</a></footer>
    </>
  )
}
