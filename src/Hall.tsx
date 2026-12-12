import { useEffect, useRef } from 'react'
import { shown, type Project } from './content/site'

/* Selected work: the four main projects, strongest first, two to a row. Each card's still waits in black and white;
   reach for one (hover, or keyboard focus) and it takes its color and plays a few seconds of the real thing.
   On a touch screen the card crossing the middle of the screen does the same. With reduced motion, only the color
   comes in: no clip plays. Clips (public/clips) load only when first wanted. */
const main = shown.filter(p => p.main).sort((a, b) => a.main! - b.main!)
const more = shown.filter(p => !p.main)
const base = import.meta.env.BASE_URL
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function Card({ p }: { p: Project }) {
  const href = p.caseStudy ?? p.live
  const away = !p.caseStudy && !!p.live
  const still = p.clip ? `${base}clips/${p.clip}` : `${base}${p.thumb}`
  const c = p.card
  const body = (
    <>
      <span className="card-pic">
        <img src={`${still}-960.webp`} srcSet={`${still}-480.webp 480w, ${still}-960.webp 960w`} sizes="(min-width: 760px) 600px, 92vw" width={960} height={600} loading="lazy" decoding="async" alt="" />
        {p.clip && <video muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} data-src={`${base}clips/${p.clip}.webm`} />}
      </span>
      <span className="card-text">
        {c && <span className="card-meta">{c.context} <span aria-hidden="true">·</span> {c.year}</span>}
        <h3 className="card-h">{p.title}{href && <span className="card-arrow" aria-hidden="true">{away ? '↗' : '→'}</span>}</h3>
        <span className="card-out">{c?.metric && <b>{c.metric}</b>}{c ? c.outcome : p.summary}</span>
      </span>
    </>
  )
  return (
    <li className="card" id={`project-${p.slug}`}>
      {href
        ? <a className="card-link" href={href} {...(away ? { target: '_blank', rel: 'noopener' } : {})}>{body}{away && <span className="sr-only"> (opens in a new tab)</span>}</a>
        : <div className="card-link">{body}</div>}
    </li>
  )
}

export default function Hall() {
  const ul = useRef<HTMLUListElement>(null)
  useEffect(() => {
    const list = ul.current; if (!list) return
    const play = (card: Element, on: boolean) => {
      card.classList.toggle('lit', on)
      const v = card.querySelector('video'); if (!v) return
      if (on && !calm()) { if (!v.src) v.src = v.dataset.src!; v.play().then(() => card.classList.add('moving')).catch(() => {}) }
      else { card.classList.remove('moving'); v.pause() }
    }
    const cards = [...list.querySelectorAll('.card')]
    const offs: (() => void)[] = []
    if (matchMedia('(hover: hover)').matches) {
      for (const card of cards) {
        const a = card.querySelector('.card-link')!
        const on = () => play(card, true), off = () => { if (!a.matches(':focus-visible')) play(card, false) }, blur = () => play(card, false)
        a.addEventListener('pointerenter', on); a.addEventListener('pointerleave', off); a.addEventListener('focus', on); a.addEventListener('blur', blur)
        offs.push(() => { a.removeEventListener('pointerenter', on); a.removeEventListener('pointerleave', off); a.removeEventListener('focus', on); a.removeEventListener('blur', blur) })
      }
    } else {
      // no hover on a touch screen: the card crossing the middle of the screen comes alive instead
      const io = new IntersectionObserver(es => es.forEach(e => play(e.target, e.isIntersecting)), { rootMargin: '-49% 0px -49% 0px' })
      cards.forEach(el => io.observe(el)); offs.push(() => io.disconnect())
    }
    return () => offs.forEach(f => f())
  }, [])
  return (
    <div className="pw">
      <div className="pw-head">
        <h2 id="work-title" className="sec-title"><span>Selected work</span></h2>
      </div>
      <ul ref={ul} className="pw-grid">
        {main.map(p => <Card key={p.slug} p={p} />)}
      </ul>
      {more.length > 0 && (
        <p className="pw-more"><span>More projects</span>
          {more.map(p => {
            const href = p.caseStudy ?? p.live
            return <span key={p.slug} id={`project-${p.slug}`}>{href ? <a href={href} target="_blank" rel="noopener">{p.title}<span aria-hidden="true"> ↗</span><span className="sr-only"> (opens in a new tab)</span></a> : p.title}{p.card && <> · {p.card.outcome}</>}</span>
          })}
        </p>
      )}
    </div>
  )
}
