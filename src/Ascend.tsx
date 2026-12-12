import { useEffect } from 'react'
import ReadingRail from './ReadingRail'
import { person } from './content/site'

/* The Ascend case study. Every word and picture comes from Farha's own case study
   (farhasdesign.framer.website/ascend): tightened in places, nothing added. */
const A = `${import.meta.env.BASE_URL}ascend/`
const HOME = './index.html'
const PROTOTYPE = 'https://www.figma.com/proto/A0odfhPk8R1t3pvb08u6Vb/Untitled?node-id=75-232&scaling=scale-down&content-scaling=fixed&starting-point-node-id=75%3A232&page-id=0%3A1'

const NOTES = [
  { t: 'Financial uncertainty', n: ['“I don’t really know how much college will actually cost me.”', 'Scholarships feel difficult to find and compare.', 'Financial aid terminology can be confusing.'] },
  { t: 'Guidance and preparation', n: ['“I know I need to apply, but I don’t know what to do next.”', 'Family can be supportive without knowing the U.S. college process.', 'College information is spread across too many places.'] },
  { t: 'Emotional pressure', n: ['“I’m scared to make the wrong decision.”', 'Students feel pressure to make their families proud.', 'Uncertainty can make students question whether they’re making the right choices.'] },
  { t: 'Time and responsibilities', n: ['Deadlines can be difficult to keep track of.', 'College tasks compete with school, work, and other responsibilities.', 'A checklist or progress tracker could reduce the mental load.'] },
]
const ANSWERS = [
  ['Information overload', 'Personalized roadmap', 'Breaks the college journey into manageable next steps.'],
  ['Complicated navigation', 'Connected experience', 'Brings colleges, financial aid, applications, and deadlines into one journey.'],
  ['Lack of personalization', 'Tailored guidance', 'Uses onboarding preferences to surface more relevant colleges, opportunities, and tasks.'],
  ['Difficulty tracking progress', 'Actionable dashboard', 'Shows upcoming deadlines, completed tasks, and the next milestone.'],
]
const ROUNDS = [
  { t: 'A simpler homepage', said: '2 of 5 participants found the homepage overwhelming, because sections and navigation options competed for attention.', did: 'I simplified the layout and strengthened the hierarchy, so next steps and priority tasks are easier to find.', img: 'home', old: [603, 1017], now: 'home-new', size: [402, 623] },
  { t: 'Clearer financial aid', said: '3 of 5 participants needed more context around FAFSA information, requirements, and tasks before knowing what to do.', did: 'The final screen leads with the next FAFSA step and its checklist, with official guidance in plain words.', img: 'aid', old: [603, 1342], now: 'aid', size: [402, 874] },
  { t: 'A roadmap you can read', said: '4 of 5 participants struggled to tell completed, current, and upcoming milestones apart.', did: 'I redesigned progress states and milestone indicators, so a student’s position and next step are immediately visible.', img: 'roadmap', old: [603, 1311], now: 'roadmap', size: [402, 874] },
  { t: 'More predictable interactions', said: 'Some buttons, icons, and illustrations didn’t make clear what would happen when selected.', did: 'I refined labels, button hierarchy, and interaction cues, so users can predict where each action leads.', img: 'explore', old: [603, 1311], now: 'explore', size: [402, 874] },
]
const FINAL = [['start', 'Start'], ['set', 'Personalized onboarding'], ['home', 'Home'], ['roadmap', 'Roadmap'], ['explore', 'Explore colleges'], ['details', 'College details'], ['saved', 'Saved colleges'], ['matches', 'Recommended matches'], ['aid', 'Financial aid']]

const Phone = ({ src, alt, w = 402, h = 874, eager }: { src: string; alt: string; w?: number; h?: number; eager?: boolean }) =>
  <img className="phone" src={`${A}${src}.webp`} width={w} height={h} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />

/* a picture with small print: it opens full size */
const Plate = ({ src, w, h, alt, cap, cls = '' }: { src: string; w: number; h: number; alt: string; cap: string; cls?: string }) => (
  <figure className={`plate ${cls}`}>
    <a href={`${A}${src}.webp`} target="_blank" rel="noopener"><img src={`${A}${src}.webp`} width={w} height={h} alt={alt} loading="lazy" decoding="async" /><span className="sr-only"> (opens full size in a new tab)</span></a>
    <figcaption>{cap}</figcaption>
  </figure>
)

export default function Ascend() {
  useEffect(() => {
    const nav = document.querySelector<HTMLElement>('.nav')
    const on = () => { document.documentElement.toggleAttribute('data-stuck', scrollY > 30); nav?.style.setProperty('--grid-y', `${-(scrollY % 24)}px`) }
    on(); addEventListener('scroll', on, { passive: true }); return () => removeEventListener('scroll', on)
  }, [])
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

      <main id="main" className="cs">
        <header className="cs-hero" id="overview">
          <div>
            <a className="cs-back" href={`${HOME}#project-ascend`}><span aria-hidden="true">←</span> back to the wall</a>
            <h1>Ascend</h1>
            <p className="cs-lead">Turning college uncertainty into a clear path forward for first-generation students.</p>
            <p>A mobile college-planning experience that helps first-generation high school students understand financial aid, explore colleges, track important tasks, and know what to do next.</p>
            <div className="hero-cta">
              <a className="btn" href={PROTOTYPE} target="_blank" rel="noopener">Try the prototype <span aria-hidden="true">↗</span><span className="sr-only"> (Figma, opens in a new tab)</span></a>
              <a className="btn-quiet" href="#testing">Skip to what testing changed</a>
            </div>
          </div>
          <div className="trio"><Phone eager src="roadmap" alt="Ascend’s roadmap screen" /><Phone eager src="start" alt="Ascend’s start screen: Creating your future one step at a time" /><Phone eager src="aid" alt="Ascend’s financial aid screen" /></div>
        </header>

        <dl className="cs-facts">
          <div><dt>My role</dt><dd>Sole UX/UI designer</dd></div>
          <div><dt>When</dt><dd>July–October 2026</dd></div>
          <div><dt>Research</dt><dd>5 interviews, 2 rounds of moderated usability testing</dd></div>
          <div><dt>What I made</dt><dd>High-fidelity mobile prototype</dd></div>
        </dl>

        <section className="cs-result" aria-labelledby="r">
          <h2 id="r"><span>60%</span> <i aria-label="to">→</i> <span>100%</span></h2>
          <p>Task completion across Ascend’s core user flows, after two rounds of moderated usability testing.</p>
        </section>

        <section className="cs-sec" id="problem">
          <h2 className="sec-title"><span>The problem</span></h2>
          <div className="cs-col">
            <p className="cs-big">College guidance is everywhere, but rarely in one place.</p>
            <p>Imagine Sara, the first in her family to apply to college. She’s jumping between college websites, FAFSA, scholarship pages, application portals, and deadlines, without someone at home who’s been through it before. The information exists. Figuring out what to do, when to do it, and what matters most is the real challenge.</p>
          </div>
        </section>

        <section className="cs-sec" id="learned">
          <h2 className="sec-title"><span>What I learned</span></h2>
          <div className="cs-col">
            <p>I interviewed five first-generation high school seniors from immigrant families. I assumed lack of family support would be the biggest challenge. Instead, students described supportive families who sometimes lacked experience with the U.S. college system.</p>
          </div>
          <div className="notes">
            {NOTES.map(g => <div key={g.t} className="note-group"><h3>{g.t}</h3><ul>{g.n.map(x => <li key={x}>{x}</li>)}</ul></div>)}
          </div>
          <div className="shift">
            <p><span>Before, I thought:</span> “How can I give students more college information?”</p>
            <p><span>After, I learned to ask:</span> “How can I help students understand what matters to them and know what to do next?”</p>
          </div>
          <div className="cs-col">
            <p>I also compared four platforms: BigFuture, Common App, Going Merry, and StudentAid.gov. They’re established and full of resources, but the experience is fragmented across them and personalized, end-to-end guidance is limited. That gap became Ascend’s opportunity.</p>
            <p>To stay grounded in those challenges, I created Sara, a persona representing the needs, goals, and circumstances shared by the students I interviewed.</p>
          </div>
          <Plate src="persona" w={1222} h={1105} cap="Sara, the persona I designed for" alt="Persona of Sara Ahmed, 18, a high school senior and first-generation college applicant. Goals: understand how to apply for financial aid, identify affordable colleges, track requirements and deadlines, and make an informed decision about costs. Frustrations: lack of guidance, financial uncertainty, and a complicated application process." />
        </section>

        <section className="cs-hmw"><p>How might we turn an overwhelming college process into <mark>clear, manageable next steps</mark> for first-generation students?</p></section>

        <section className="cs-sec" id="plan">
          <h2 className="sec-title"><span>From insight to plan</span></h2>
          <div className="cs-col"><p>Students didn’t necessarily need more information. They needed help understanding what mattered, what applied to them, and what to do next. So each frustration got an answer.</p></div>
          <ul className="answers">{ANSWERS.map(([a, b, c]) => <li key={a}><s>{a}</s><strong>{b}</strong><span>{c}</span></li>)}</ul>
          <div className="cs-col">
            <h3>Three connected experiences</h3>
            <ul className="cs-list">
              <li><b>College search + save.</b> Explore colleges, review details, and save options.</li>
              <li><b>Financial aid + opportunities.</b> Discover relevant aid, understand eligibility, and save opportunities.</li>
              <li><b>Roadmap + progress.</b> See upcoming tasks, documents, and deadlines, and update progress toward a decision.</li>
            </ul>
          </div>
          <Plate cls="wide" src="flow" w={1918} h={820} cap="The user flow, from personalization to a college decision" alt="User flow task map: a student opens the app, answers questions, lands on the home page, searches and saves colleges, explores financial aid, checks tasks and deadlines, and accepts an offer." />
        </section>

        <section className="cs-sec" id="sketches">
          <h2 className="sec-title"><span>Sketches first</span></h2>
          <div className="cs-col"><p>I explored several layouts on paper, starring the elements that best supported clarity, organization, and easy navigation. Then I moved into digital wireframes and connected them into a low-fidelity prototype to test the core journey.</p></div>
          <div className="sketches">
            <Plate src="sketch-1" w={966} h={778} cap="Personalization, on paper" alt="Photo of paper wireframes for the personalization screens, with the refined version outlined in red." />
            <Plate src="sketch-2" w={950} h={836} cap="The homepage, on paper" alt="Photo of paper wireframes for the homepage, with the refined version outlined in red." />
          </div>
          <Plate cls="wide" src="lofi" w={1556} h={1130} cap="The low-fidelity prototype, connected screen to screen" alt="Low-fidelity prototype: eleven grey wireframe screens joined by blue connection lines." />
        </section>

        <section className="cs-sec" id="testing">
          <h2 className="sec-title"><span>What testing changed</span></h2>
          <div className="cs-col"><p>Five participants tried Ascend’s core journey: personalizing it, navigating the homepage, saving a college, exploring financial aid, and identifying the next step. Each thing they stumbled on became a change.</p></div>
          {ROUNDS.map(r => (
            <article key={r.t} className="round">
              <div><h3>{r.t}</h3><p><b>What I heard</b>{r.said}</p><p><b>What I changed</b>{r.did}</p></div>
              <figure><Phone src={`${r.img}-old`} w={r.old[0]} h={r.old[1]} alt={`${r.t}: the wireframe before`} /><figcaption>before</figcaption></figure>
              <figure><Phone src={r.now} w={r.size[0]} h={r.size[1]} alt={`${r.t}: the final screen`} /><figcaption>after</figcaption></figure>
            </article>
          ))}
        </section>

        <section className="cs-sec" id="system">
          <h2 className="sec-title"><span>An accessible design system</span></h2>
          <div className="cs-col">
            <p>Deep navy establishes trust and structure, while orange, yellow, cream, and light blue add warmth. Charis SIL gives the brand a welcoming personality; Roboto keeps the interface readable.</p>
            <ul className="cs-list">
              <li><b>More than color.</b> Icons, labels, checkmarks, and progress indicators reinforce important states.</li>
              <li><b>Larger touch targets.</b> Buttons, filters, cards, and tasks have large touch areas with clear spacing.</li>
              <li><b>Steady navigation.</b> Four parts, always in the same place: Home, Colleges, Financial Aid, and Profile.</li>
            </ul>
          </div>
          <Plate src="system" w={1790} h={1696} cap="Logo, color, type, buttons, icons, and navigation" alt="Ascend’s design system sheet: logos, a six-color palette of navy, red, orange, yellow, cream and light blue, typography, buttons, icons, and navigation bars." />
        </section>

        <section className="cs-sec cs-final" id="final">
          <h2 className="sec-title"><span>The final design</span></h2>
          <ul className="reel" tabIndex={0} aria-label="Final screens, scroll sideways">{FINAL.map(([s, t]) => <li key={s}><Phone src={s} alt={`${t} screen`} {...(s === 'saved' ? { w: 804, h: 1748 } : {})} /><span>{t}</span></li>)}</ul>
          <blockquote><p>“I like how it gives me options before I can even think about what to do next.”</p><cite>Usability test participant</cite></blockquote>
          <p className="cs-center"><a className="btn" href={PROTOTYPE} target="_blank" rel="noopener">Try the prototype <span aria-hidden="true">↗</span><span className="sr-only"> (Figma, opens in a new tab)</span></a></p>
        </section>

        <section className="cs-sec" id="looking-back">
          <h2 className="sec-title"><span>Looking back</span></h2>
          <div className="back">
            <div><h3>What I learned</h3><p>To design around what people need rather than simply adding more features, to challenge my own assumptions, and to let user feedback shape the final experience.</p></div>
            <div><h3>What I’m most proud of</h3><p>How much Ascend evolved through testing. The final experience gives students not more information, but the right information at the right moment.</p></div>
            <div><h3>What I’d do next</h3><p>Test with a broader group of first-generation students, expand college comparisons and personalized aid guidance, and continue accessibility testing.</p></div>
          </div>
        </section>

        <ReadingRail sections={[['overview', 'Overview'], ['problem', 'The problem'], ['learned', 'What I learned'], ['plan', 'Insight to plan'], ['sketches', 'Sketches'], ['testing', 'What testing changed'], ['system', 'Design system'], ['final', 'Final design'], ['looking-back', 'Looking back']]} />

        <nav className="cs-end" aria-label="More">
          <a href={`${HOME}#project-ascend`}><span aria-hidden="true">←</span> Back to the wall</a>
          <a href={`${HOME}#contact`}>Come say hi <span aria-hidden="true">→</span></a>
        </nav>
      </main>
      <footer className="foot"><span>© {new Date().getFullYear()} {person.name}</span><a href="#main">Back to top ↑</a></footer>
    </>
  )
}
