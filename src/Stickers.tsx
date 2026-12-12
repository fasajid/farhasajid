import { person } from './content/site'

/* Currently / previously, as stickers shaped like what they say: a graduation cap for studying, a browser window
   for front-end work, a certificate for the certificate. Each is a flat vector drawing with ink outlines; the white
   die-cut edge and the shadow come from the li (styles.css), so they follow the outline. Text sits on top as real text. */
const INK = '#1B1A17'
const line = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

const ART: Record<string, { box: string; art: React.ReactNode }> = {
  cap: {
    box: '0 0 240 236',
    art: <>
      {/* the banner's tails, then the banner */}
      <path d="M4 160H32V214H4L17 187Z" fill="#4FC79B" {...line} />
      <path d="M236 160H208V214H236L223 187Z" fill="#4FC79B" {...line} />
      <rect x="22" y="146" width="196" height="84" rx="6" fill="#A6EBCF" {...line} />
      {/* the cap */}
      <path d="M62 84V122C62 142 178 142 178 122V84Z" fill="#9C84F2" {...line} />
      <path d="M120 16 230 58 120 100 10 58Z" fill="#CDBBFF" {...line} />
      <path d="M120 58 200 72V110" fill="none" {...line} />
      <path d="M193 108H207L212 134H188Z" fill="#FF9F59" {...line} strokeWidth={2.5} />
      <circle cx="120" cy="58" r="5.5" fill={INK} />
    </>,
  },
  browser: {
    box: '0 0 300 204',
    art: <>
      <rect x="5" y="5" width="272" height="172" rx="14" fill="#FFC2B3" {...line} />
      <path d="M5 19A14 14 0 0 1 19 5H263A14 14 0 0 1 277 19V40H5Z" fill="#FF8370" {...line} />
      <circle cx="25" cy="22.5" r="5.5" fill="#FF6B8B" {...line} strokeWidth={2} />
      <circle cx="42" cy="22.5" r="5.5" fill="#FFD23F" {...line} strokeWidth={2} />
      <circle cx="59" cy="22.5" r="5.5" fill="#6FD66F" {...line} strokeWidth={2} />
      <text x="262" y="28" textAnchor="end" fill="#fff" style={{ font: '700 15px var(--text)', letterSpacing: '.04em' }}>&lt;/&gt;</text>
      {/* a cursor, reaching out past the window */}
      <path d="M244 136V192L257 179L266 199L276 195L267 175H285Z" fill="#fff" {...line} />
    </>,
  },
  cert: {
    box: '0 0 256 232',
    art: <>
      <rect x="6" y="6" width="236" height="172" rx="6" fill="#EAF3FF" {...line} />
      <rect x="17" y="17" width="214" height="150" rx="3" fill="none" stroke="#5B86E5" strokeWidth="2.5" />
      {/* the seal and its ribbons */}
      <path d="M196 176 186 224 198 215 206 228 212 182Z" fill="#3561C7" {...line} strokeWidth={2.5} />
      <path d="M224 176 234 224 222 215 214 228 208 182Z" fill="#3561C7" {...line} strokeWidth={2.5} />
      <polygon points="210.0,135.0 214.9,141.5 221.9,137.4 223.9,145.2 231.9,144.1 230.8,152.1 238.6,154.1 234.5,161.1 241.0,166.0 234.5,170.9 238.6,177.9 230.8,179.9 231.9,187.9 223.9,186.8 221.9,194.6 214.9,190.5 210.0,197.0 205.1,190.5 198.1,194.6 196.1,186.8 188.1,187.9 189.2,179.9 181.4,177.9 185.5,170.9 179.0,166.0 185.5,161.1 181.4,154.1 189.2,152.1 188.1,144.1 196.1,145.2 198.1,137.4 205.1,141.5" fill="#9DBDFF" {...line} strokeWidth={2.5} />
      <circle cx="210" cy="166" r="17" fill="#5B86E5" {...line} strokeWidth={2} />
      <path d="M201.5 166.5 207.5 172.5 219 160" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </>,
  },
}

export default function Stickers() {
  return (
    <section className="stickers" aria-label="Currently and previously">
      <ul>
        {person.notes.map(n => {
          const a = ART[n.shape]
          return (
            <li key={n.title} className={`stk stk-${n.shape}`}>
              <svg viewBox={a.box} aria-hidden="true">{a.art}</svg>
              <p className="stk-t"><span className="stk-l">{n.label}</span> <b>{n.title}</b> <span className="stk-w">{n.where.replaceAll(' · ', '\u00a0· ')}</span></p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
