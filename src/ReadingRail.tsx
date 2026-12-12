import { useEffect, useRef, useState } from 'react'

/* Where you are in a long read: on wide screens a rail down the right side listing the sections, with the one you're
   reading marked and a line that fills as you go; on narrower screens a thin bar across the top. The links jump to a
   section. Nothing moves the page on its own. */
export default function ReadingRail({ sections }: { sections: [id: string, label: string][] }) {
  const [active, setActive] = useState(sections[0][0])
  const fill = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const els = sections.map(([id]) => document.getElementById(id)).filter(Boolean) as HTMLElement[]
    let raf = 0
    const update = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0
      document.documentElement.style.setProperty('--read', String(p))
      // the section you're in: the last one whose top has passed a third of the way down the screen
      const line = innerHeight / 3
      let cur = els[0]?.id
      for (const el of els) if (el.getBoundingClientRect().top <= line) cur = el.id
      if (p > .995) cur = els[els.length - 1]?.id
      setActive(a => (a === cur ? a : cur!))
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(update) }
    update(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [sections])

  const at = sections.findIndex(([id]) => id === active)
  return (
    <>
      <div className="read-bar" aria-hidden="true"><div ref={fill} /></div>
      <nav className="rail" aria-label="Sections of this case study">
        <ol>
          {sections.map(([id, label], i) => (
            <li key={id} className={i < at ? 'done' : i === at ? 'here' : ''}>
              <a href={`#${id}`} aria-current={i === at ? 'location' : undefined}>{label}</a>
            </li>
          ))}
        </ol>
      </nav>
    </>
  )
}
