import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import { bizHover, charmNote, items, person } from './content/site'

gsap.registerPlugin(MotionPathPlugin)

const ART = `${import.meta.env.BASE_URL}art/`

/* The hero: my headline on the left, my bag beside it. Pressed, the bag tips everything out onto the page below,
   and the page grows to make room for it.
   Desktop: x and y are in --u on a table W wide; packed it is H_PACKED tall (just the headline and the bag), open H_OPEN.
   Phone: x is % of the width, y is in vw down a long table under the headline. */
/* abs: a spot someone dragged a thing to, in --u from the top of the table. Otherwise a desktop y is laid out
   from the hero band: --band tall (the headline and bag fill the screen), with the spill starting 36u down. */
type Spot = { x: number; y: number; r: number; abs?: boolean }
const BAND = 36
type Place = { d: Spot; m: Spot }
const W = 112
const PLACES: Record<string, Place> = {
  purse: { d: { x: 72, y: 0, r: -4 }, m: { x: 5, y: 4, r: -3 } },
  'item-11': { d: { x: 2, y: 37, r: -3 }, m: { x: 2, y: 206, r: -3 } },      // laptop
  'item-2': { d: { x: 52, y: 38, r: 14 }, m: { x: 16, y: 112, r: 10 } }, // lip conditioner
  'item-6': { d: { x: 88, y: 67, r: -6 }, m: { x: 57, y: 214, r: -5 } },      // camera
  'item-5': { d: { x: 65, y: 36, r: 6 }, m: { x: 4, y: 148, r: -5 } },     // notebook
  'item-7': { d: { x: 86, y: 38, r: -5 }, m: { x: 58, y: 114, r: 5 } },      // earbuds
  'item-3': { d: { x: 34, y: 41, r: 8 }, m: { x: 44, y: 148, r: 6 } },        // keys
  'item-4': { d: { x: 42, y: 60, r: -12 }, m: { x: 50, y: 183, r: -8 } }, // pen
  'item-10': { d: { x: 69, y: 61, r: 5 }, m: { x: 5, y: 264, r: 5 } },     // sunglasses
  'item-8': { d: { x: 99.5, y: 37, r: 5 }, m: { x: 77, y: 150, r: 4 } },       // makeup
  'item-12': { d: { x: 88, y: 52, r: -4 }, m: { x: 60, y: 260, r: -4 } },     // phone
  'item-13': { d: { x: 52.5, y: 72, r: 9 }, m: { x: 39, y: 292, r: 6 } },     // photobooth picture
  biz: { d: { x: 5, y: 67.5, r: -6 }, m: { x: 14, y: 336, r: -4 } },
}

/* The bag's mouth, measured on the tote drawing: from the centre of the image, as a share of its width and height. */
const MOUTH = { x: 0.02, y: -0.36 }
/* The strawberry charm, on the tote drawing (share of its width and height) */
const CHARM = { left: 33, top: 70, width: 26, height: 27 }

type Phase = 'packed' | 'unpacking' | 'open' | 'packing'

const phoneQuery = '(max-width: 760px)'
const calmQuery = '(prefers-reduced-motion: reduce)'
function useQuery(q: string) {
  const [on, setOn] = useState(() => matchMedia(q).matches)
  useEffect(() => { const m = matchMedia(q); const f = () => setOn(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [q])
  return on
}

/* ---- geometry. Pieces carry a CSS rotate (their resting tilt), which applies on top of GSAP's transform,
   so an offset on the page is turned back by that tilt before GSAP moves the piece by it. */
type V = { x: number; y: number }
const rot = (v: V, deg: number): V => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return { x: v.x * c - v.y * s, y: v.x * s + v.y * c } }
const tiltOf = (el: HTMLElement) => parseFloat(el.style.getPropertyValue('--r')) || 0
const centreOf = (el: HTMLElement): V => ({ x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2 })
const by = (el: HTMLElement, d: V) => rot(d, -tiltOf(el))   // a page offset, as GSAP x/y for this piece
/* GSAP moves a piece's inner .fly, never the piece itself: the piece keeps its CSS tilt and hover moves, which GSAP would otherwise absorb */
const fly = (el: HTMLElement) => el.firstElementChild as HTMLElement

type Els = { table: HTMLElement; bag: HTMLElement; hint: HTMLElement; biz: HTMLElement; items: HTMLElement[] }

const weightOf = (id: string) => items.find(i => i.id === id)?.weight ?? 0.1
/* where the bag's mouth is, with the bag moved by d, turned by deg and scaled by s */
const mouthAt = (bag: HTMLElement, d: V, deg: number, s = 1): V => {
  const c = centreOf(bag), m = rot({ x: MOUTH.x * bag.offsetWidth * s, y: MOUTH.y * bag.offsetHeight * s }, tiltOf(bag) + deg)
  return { x: c.x + d.x + m.x, y: c.y + d.y + m.y }
}
/* the order things tumble out: a couple of light things slip out first, the heavy ones follow with a thud */
const SPILL = ['item-2', 'item-4', 'item-5', 'item-13', 'item-11', 'item-8', 'item-3', 'item-10', 'item-1', 'item-7', 'item-6', 'item-12', 'biz']
/* a steady "random" number for each thing, so it is loose but the same every time */
const jit = (i: number, k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) }

/* How one thing falls: thrown from the bag's mouth, pulled down by one gravity for everything, landing a little short of
   where it ends up, then bouncing (light things more, heavy ones barely) and sliding the rest of the way while its spin dies out. */
function fall(el: HTMLElement, from: V, unit: number, i: number) {
  const w = weightOf(el.dataset.id!), c = centreOf(el), start = { x: from.x - c.x, y: from.y - c.y }
  const g = 185 * unit, up = (14 + (1 - w) * 30 + jit(i, 1) * 10) * unit, drop = Math.max(2 * unit, -start.y)
  const air = (up + Math.sqrt(up * up + 2 * g * drop)) / g            // time in the air, up and then down
  const e = 0.14 + (1 - w) * 0.2 + jit(i, 2) * 0.05                   // how much speed a bounce keeps
  const hits: { t: number; v: number; d: number }[] = []
  let v = (g * air - up) * e, t = air
  for (let k = 0; k < 3 && v > 5 * unit; k++) { const d = (2 * v) / g; hits.push({ t, v, d }); t += d; v *= e }
  const rest = t + 0.28, short = 0.1 + (1 - w) * 0.07
  const spin = (jit(i, 3) > 0.45 ? 1 : -1) * (50 + (1 - w) * 260 + jit(i, 4) * 60), wob = (2 + (1 - w) * 5) * (jit(i, 5) > 0.5 ? 1 : -1)
  const at = (s: number) => {
    let y = 0, x: number
    if (s < air) { y = start.y - up * s + (g * s * s) / 2; if (start.y > -2 * unit) y += (-(start.y - up * air + (g * air * air) / 2)) * (s / air); x = start.x * (1 - (s / air) * (1 - short)) }
    else {
      const h = hits.find(q => s < q.t + q.d); if (h) { const q = s - h.t; y = -(h.v * q - (g * q * q) / 2) }
      const k = Math.min(1, (s - air) / (rest - air)); x = start.x * short * Math.pow(1 - k, 2.2)
    }
    const f = Math.min(1, s / air), after = Math.max(0, s - air)
    const turn = spin * Math.pow(1 - f, 1.25) + (after ? wob * Math.exp(-after * 7) * Math.sin(after * 22) * Math.min(1, (rest - s) * 6) : 0)
    const out = Math.min(1, s / (air * 0.45)), squash = after ? Math.exp(-after * 16) * (0.03 + w * 0.05) : 0
    const size = 0.42 + 0.58 * (1 - Math.pow(1 - out, 2))
    return { ...by(el, { x, y }), rotation: turn, scaleX: size * (1 + squash), scaleY: size * (1 - squash), opacity: Math.min(1, s / 0.07) }
  }
  return { at, rest, air }
}

function reveal(e: Els) {   // reduced motion: no flight, things simply appear where they lie
  return gsap.timeline({ paused: true }).fromTo([...e.items, e.biz].map(fly), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, ease: 'none' })
}

/* Unpacking: the bag gathers itself, lifts, tips onto its side and shakes; everything falls out of the opening; it drops back on its base. */
function buildSpill(e: Els, phone: boolean, calm: boolean) {
  if (calm) return reveal(e)
  const tl = gsap.timeline({ paused: true }), bag = fly(e.bag), unit = phone ? e.table.offsetWidth / 78 : e.table.offsetWidth / W
  const tip = phone ? -112 : -103, lift = { x: (phone ? 4 : 1.5) * unit, y: -2.5 * unit }, up = by(e.bag, lift)
  const shake = (dx: number, dy: number) => by(e.bag, { x: lift.x + dx * unit, y: lift.y + dy * unit })
  const things = [...e.items, e.biz], order = SPILL.map(id => things.find(t => t.dataset.id === id)!).filter(Boolean)
  tl.set(things.map(fly), { opacity: 0, visibility: 'visible' }, 0)
    .to(e.hint, { autoAlpha: 0, duration: 0.2 }, 0)
    .to(bag, { scaleY: 0.965, scaleX: 1.02, y: 0.5 * unit, duration: 0.2, ease: 'power2.out' }, 0)          // a breath in
    .to(bag, { ...up, scaleX: 1, scaleY: 1, rotation: 7, duration: 0.42, ease: 'power3.out' }, 0.2)          // up, swinging the wrong way first
    .to(bag, { rotation: tip, duration: 0.62, ease: 'power2.inOut' }, 0.56)                                  // and over onto its side
  let t = 1.02
  const gaps = order.map((_, i) => 0.07 + jit(i, 6) * 0.09)
  const first = t, last = t + gaps.slice(0, -1).reduce((a, b) => a + b, 0)
  // loose shakes, each one softer and not quite like the one before
  for (let k = 0, at = 1.2; at < last; k++) {
    const d = 0.13 + jit(k, 7) * 0.05, s = 1 - (0.5 * (at - first)) / (last - first)
    tl.to(bag, { rotation: tip + (k % 2 ? 5 : -6) * s, ...shake((k % 2 ? 0.9 : -1.1) * s, (k % 2 ? -0.5 : 0.8) * s), duration: d, ease: 'sine.inOut' }, at)
    at += d
  }
  // empty: it rolls upright, drops, and rocks to a stop
  tl.to(bag, { rotation: 9, x: 0, y: -1.5 * unit, duration: 0.6, ease: 'power2.inOut' }, last + 0.22)
    .to(bag, { y: 0, rotation: 0, duration: 0.18, ease: 'power2.in' }, last + 0.82)
    .to(bag, { scaleY: 0.955, scaleX: 1.025, duration: 0.07, ease: 'power1.out' }, last + 1)
    .to(bag, { scaleY: 1, scaleX: 1, duration: 0.8, ease: 'elastic.out(1,.45)' }, last + 1.07)
    .to(bag, { keyframes: { rotation: [-3.2, 2.1, -1.1, 0.5, 0], ease: 'sine.inOut' }, duration: 1.1 }, last + 1)
  const from = mouthAt(e.bag, lift, tip)
  order.forEach((el, i) => {
    const f = fly(el), flight = fall(el, { x: from.x + (jit(i, 8) - 0.5) * 3 * unit, y: from.y + (jit(i, 9) - 0.5) * 4 * unit }, unit, i), clock = { s: 0 }
    tl.to(clock, { s: flight.rest, duration: flight.rest, ease: 'none', onUpdate: () => { gsap.set(f, flight.at(clock.s)) } }, t)
    const cap = el.querySelector('.cap')
    if (cap) tl.fromTo(cap, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, t + flight.rest - 0.1).set(cap, { autoAlpha: 0 }, 0)
    tl.set(f, { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, opacity: 1 }, t + flight.rest)
    t += gaps[i]
  })
  return tl
}

/* Packing up: the bag leans over to help; each thing hops up and is tossed in, and the bag gives a little as it catches it. */
function buildPack(e: Els, phone: boolean, calm: boolean) {
  if (calm) return reveal(e)
  const tl = gsap.timeline({ paused: true }), bag = fly(e.bag), unit = phone ? e.table.offsetWidth / 78 : e.table.offsetWidth / W
  const lean = -15, to = mouthAt(e.bag, { x: 0, y: 0 }, lean)
  const things = [...e.items, e.biz].sort((a, b) => a.offsetTop + a.offsetLeft * 0.3 - b.offsetTop - b.offsetLeft * 0.3)
  tl.to(bag, { rotation: lean, duration: 0.45, ease: 'back.out(1.6)' }, 0.05)
    .to(e.table.querySelectorAll('.cap'), { autoAlpha: 0, duration: 0.15 }, 0)
  let t = phone ? 0.55 : 0.4, end = 0
  things.forEach((el, i) => {
    const f = fly(el), c = centreOf(el), d = { x: to.x - c.x, y: to.y - c.y }, w = weightOf(el.dataset.id!)
    const hop = { x: -d.x * 0.02, y: -1.6 * unit }, high = { x: d.x * (0.5 + jit(i, 1) * 0.15), y: d.y - (5 + jit(i, 2) * 4) * unit }
    const dur = 0.5 + w * 0.1 + jit(i, 3) * 0.1, dir = d.x > 0 ? 1 : -1
    tl.to(f, { ...by(el, hop), rotation: -4 * dir, scale: 1.05, duration: 0.16, ease: 'power2.out' }, t)
      .to(f, { motionPath: { path: [by(el, hop), by(el, high), by(el, d)], curviness: 1.2, fromCurrent: false }, rotation: dir * (30 + (1 - w) * 150), duration: dur, ease: 'power1.in' }, t + 0.16)
      .to(f, { scale: 0.3, duration: dur * 0.55, ease: 'power2.in' }, t + 0.16 + dur * 0.45)
      .to(f, { autoAlpha: 0, duration: 0.07, ease: 'none' }, t + 0.1 + dur)
    end = Math.max(end, t + 0.16 + dur)
    if (i % 2 === 0) tl.to(bag, { keyframes: { scaleY: [1 - 0.012 - w * 0.014, 1], scaleX: [1.012, 1] }, duration: 0.16, ease: 'sine.out' }, t + 0.14 + dur)
    t += 0.07 + jit(i, 4) * 0.05
  })
  tl.to(bag, { rotation: 4, y: -0.8 * unit, duration: 0.26, ease: 'power2.inOut' }, end + 0.08)
    .to(bag, { y: 0, duration: 0.16, ease: 'power2.in' }, end + 0.34)
    .to(bag, { keyframes: { rotation: [-2.4, 1.4, -0.6, 0], ease: 'sine.inOut' }, duration: 0.85 }, end + 0.34)
  return tl
}

const MESSAGES: Record<Phase, string> = {
  packed: 'Everything is in the bag.',
  unpacking: 'Unpacking the bag.',
  open: 'Unpacked: everything in my bag is on the page. Each thing has a note about how I work.',
  packing: 'Packing everything back into the bag.',
}

export default function Bag({ children }: { children?: ReactNode }) {
  const phone = useQuery(phoneQuery)
  const calm = useQuery(calmQuery)
  const [phase, setPhase] = useState<Phase>('packed')
  const [moved, setMoved] = useState<Record<string, Spot>>({})
  const [tidying, setTidying] = useState(false)
  const [note, setNote] = useState<{ id: string; pinned: boolean } | null>(null)
  const [swing, setSwing] = useState(0)
  const top = useRef(10)
  const wrap = useRef<HTMLDivElement>(null)
  const table = useRef<HTMLDivElement>(null)
  const hint = useRef<HTMLButtonElement>(null)
  const noteEl = useRef<HTMLDivElement>(null)
  const tl = useRef<gsap.core.Timeline | null>(null)
  const hideT = useRef(0)
  const width = useRef(innerWidth)
  const open = phase === 'open', busy = phase === 'unpacking' || phase === 'packing'

  const home = (id: string): Spot => { const p = PLACES[id][phone ? 'm' : 'd']; return phone ? p : { x: (p.x / W) * 100, y: p.y, r: p.r } }
  const at = (id: string) => moved[id] ?? home(id)
  const move = (id: string, s: Spot) => setMoved(m => ({ ...m, [id]: s }))
  const tidy = () => { setTidying(true); setMoved({}); setTimeout(() => setTidying(false), 700) }

  const els = useCallback((): Els | null => {
    const t = table.current; if (!t || !hint.current) return null
    const q = (s: string) => t.querySelector<HTMLElement>(`[data-id="${s}"]`)!
    return { table: t, bag: q('purse'), hint: hint.current, biz: q('biz'), items: items.map(i => q(i.id)) }
  }, [])

  // run whatever the phase asks for, before the browser paints
  useLayoutEffect(() => {
    const e = els(); if (!e) return
    tl.current?.kill(); tl.current = null
    const loose = [e.bag, e.biz, ...e.items].map(fly).concat([...e.table.querySelectorAll<HTMLElement>('.cap')])
    if (phase === 'packed') {
      gsap.set(loose, { clearProps: 'transform,opacity,visibility' })
      gsap.set(e.hint, { autoAlpha: 1 })
    } else if (phase === 'open') {
      gsap.set(e.hint, { autoAlpha: 0 })
      gsap.set(loose, { clearProps: 'transform,opacity,visibility' })
    } else {
      const out = phase === 'unpacking', t = (out ? buildSpill : buildPack)(e, phone, calm)
      tl.current = t
      if (calm && !out) t.eventCallback('onReverseComplete', () => setPhase('packed')).progress(1).reverse()
      else t.eventCallback('onComplete', () => setPhase(out ? 'open' : 'packed')).play(0)
    }
  }, [phase, phone, calm, els])

  const skip = () => {
    tl.current?.kill()
    if (phase === 'unpacking') setPhase('open')
    else if (phase === 'packing') setPhase('packed')
    else if (phase === 'packed') setPhase('open')
  }

  // the page resized mid-animation: jump to the end
  useEffect(() => {
    const f = () => { if (busy && innerWidth !== width.current) skip(); width.current = innerWidth }
    addEventListener('resize', f); return () => removeEventListener('resize', f)
  })

  useEffect(() => () => { tl.current?.kill(); clearTimeout(hideT.current) }, [])

  /* follow the action: the page glides to what just spilled out (or back up to the bag). Any scroll of your own takes over. */
  const glideTl = useRef<gsap.core.Tween | null>(null)
  const glide = (to: number, delay = 0) => {
    glideTl.current?.kill()
    if (calm) { scrollTo({ top: to, behavior: 'instant' }); return }
    const at = { y: scrollY }
    const ev = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const
    const off = () => ev.forEach(n => removeEventListener(n, stop))
    const stop = () => { glideTl.current?.kill(); off() }
    glideTl.current = gsap.to(at, { y: to, duration: 1, delay, ease: 'power3.inOut', onUpdate: () => scrollTo({ top: at.y, behavior: 'instant' }), onComplete: off })
    ev.forEach(n => addEventListener(n, stop, { passive: true }))
  }
  useEffect(() => () => { glideTl.current?.kill() }, [])
  const was = useRef<Phase>('packed')
  useEffect(() => {
    const from = was.current; was.current = phase
    const t = table.current; if (!t) return
    const top = t.getBoundingClientRect().top + scrollY, navH = document.querySelector<HTMLElement>('.nav')?.offsetHeight ?? 0
    if (from === 'packed' && phase !== 'packed') {
      const spill = [...t.querySelectorAll<HTMLElement>('.item')], first = Math.min(...spill.map(e => e.offsetTop))
      const last = Math.max(...[...spill, t.querySelector<HTMLElement>('.biz')!].map(e => e.offsetTop + e.offsetHeight))
      // all of it on screen if it fits, otherwise from its top
      const y = top + Math.min(first - navH - 24, Math.max(0, last + 64 - innerHeight))
      if (y > scrollY) glide(y, phone ? 1.9 : 1.75)
    } else if (phase === 'packing') {
      const y = Math.max(0, top - navH - 24)
      if (y < scrollY) glide(y)
    }
  }, [phase])   // eslint-disable-line react-hooks/exhaustive-deps

  const unpack = async () => {
    if (phase !== 'packed') return   // one animation at a time
    const imgs = [...(table.current?.querySelectorAll('img') ?? [])]
    await Promise.race([Promise.all(imgs.map(i => i.decode().catch(() => {}))), new Promise(r => setTimeout(r, 700))])
    setPhase(p => (p === 'packed' ? 'unpacking' : p))
  }
  const pack = () => {
    if (phase !== 'open') return
    setNote(null)
    if (Object.keys(moved).length) { tidy(); setTimeout(() => setPhase(p => (p === 'open' ? 'packing' : p)), 650) }
    else setPhase('packing')
  }

  /* ---- notes: shown on hover or focus, kept by a click or tap */
  const show = (id: string) => { clearTimeout(hideT.current); setNote(p => (p?.id === id ? p : { id, pinned: false })) }
  const hideSoon = (id: string) => { clearTimeout(hideT.current); hideT.current = window.setTimeout(() => setNote(p => (p?.pinned || p?.id !== id ? p : null)), 120) }
  useEffect(() => { if (!open) setNote(null) }, [open])
  useEffect(() => {
    if (!note) return
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setNote(null) }
    const down = (e: PointerEvent) => { const t = e.target as HTMLElement; if (!(note.id === 'charm' ? t.closest('.charm') : t.closest(`[data-id="${note.id}"]`))) setNote(null) }
    addEventListener('keydown', key); addEventListener('pointerdown', down)
    return () => { removeEventListener('keydown', key); removeEventListener('pointerdown', down) }
  }, [note])

  // write the note in the clearest space beside its thing, and draw a curved arrow from one to the other
  useLayoutEffect(() => {
    const n = noteEl.current, w = wrap.current
    if (!note || !n || !w) return
    const anchor = note.id === 'charm' ? w.querySelector<HTMLElement>('.charm') : w.querySelector<HTMLElement>(`[data-id="${note.id}"]`)
    if (!anchor) return
    const a = (anchor.querySelector('.cut img, .booth') ?? anchor.querySelector('img, .booth') ?? anchor).getBoundingClientRect(), wr = w.getBoundingClientRect()
    const words = n.querySelector('p')!, nw = words.offsetWidth, nh = words.offsetHeight
    const navB = document.querySelector('.nav')?.getBoundingClientRect().bottom ?? 0
    const b = { l: Math.max(wr.left, 0) + 10, r: Math.min(wr.right, innerWidth) - 10, t: Math.max(wr.top, navB) + 10, bt: Math.min(wr.bottom, innerHeight) - 10 }
    const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, Math.max(lo, hi)))
    const g = phone ? 30 : 44, cx = a.left + a.width / 2, cy = a.top + a.height / 2
    const others = [...w.querySelectorAll<HTMLElement>('.piece:not(.purse)')].filter(q => q !== anchor).map(q => q.getBoundingClientRect())
    const lap = (x: number, y: number, q: DOMRect, m = 0) => Math.max(0, Math.min(x + nw + m, q.right) - Math.max(x - m, q.left)) * Math.max(0, Math.min(y + nh + m, q.bottom) - Math.max(y - m, q.top))
    const spots = [[a.right + g, cy - nh * 0.9], [a.right + g, cy + nh * 0.2], [a.left - g - nw, cy - nh * 0.9], [a.left - g - nw, cy + nh * 0.2],
      [cx - nw * 0.2, a.top - g - nh], [cx - nw * 0.8, a.top - g - nh], [cx - nw * 0.2, a.bottom + g + 14], [cx - nw * 0.8, a.bottom + g + 14]]
    const best = spots.map(([x0, y0]) => {
      const x = clamp(x0, b.l, b.r - nw), y = clamp(y0, b.t, b.bt - nh)
      return { x, y, cost: lap(x, y, a, 16) * 8 + others.reduce((s, q) => s + lap(x, y, q), 0) + (Math.abs(x - x0) + Math.abs(y - y0)) * 30 }
    }).sort((p, q) => p.cost - q.cost)[0]
    words.style.left = `${best.x - wr.left}px`; words.style.top = `${best.y - wr.top}px`
    // the arrow: from the near edge of the words to just inside the near edge of the thing
    const mx = best.x + nw / 2, my = best.y + nh / 2, ax = cx - mx, ay = cy - my
    const edge = (hw: number, hh: number, dx: number, dy: number) => 1 / Math.max(Math.abs(dx) / hw, Math.abs(dy) / hh, 1e-6)
    const k1 = edge(nw / 2 + 7, nh / 2 + 7, ax, ay), k2 = edge(a.width * 0.47, a.height * 0.47, ax, ay)
    const p1 = { x: mx + ax * k1 - wr.left, y: my + ay * k1 - wr.top }, p2 = { x: cx - ax * k2 - wr.left, y: cy - ay * k2 - wr.top }
    const lx = p2.x - p1.x, ly = p2.y - p1.y, bend = (note.id.length + Math.round(a.left)) % 2 ? 0.34 : -0.34
    const q = { x: p1.x + lx * 0.5 - ly * bend, y: p1.y + ly * 0.5 + lx * bend }, ang = Math.atan2(p2.y - q.y, p2.x - q.x), hl = 11
    const tip = (o: number) => `${(p2.x - hl * Math.cos(ang + o)).toFixed(1)} ${(p2.y - hl * Math.sin(ang + o)).toFixed(1)}`
    const [line, head] = [...n.querySelectorAll('path')]
    line.setAttribute('d', `M${p1.x.toFixed(1)} ${p1.y.toFixed(1)}Q${q.x.toFixed(1)} ${q.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`)
    head.setAttribute('d', `M${tip(0.55)}L${p2.x.toFixed(1)} ${p2.y.toFixed(1)}L${tip(-0.5)}`)
  }, [note?.id, phone])

  const activate = (id: string, el: HTMLElement) => {
    clearTimeout(hideT.current)
    setNote(p => (p?.id === id && p.pinned ? null : { id, pinned: true }))
    if (!calm) gsap.fromTo(fly(el), { rotation: 0 }, { keyframes: { rotation: [-4, 3, -1.5, 0] }, duration: 0.45, ease: 'none', clearProps: 'transform' })
  }

  const piece = (id: string, label: string, kind: string, children: ReactNode, o: Partial<PieceProps> = {}) => (
    <Piece key={id} id={id} label={label} kind={kind} at={at(id)} yUnit={phone ? 'vw' : 'u'} draggable={!phone && open} onMove={move} top={top} {...o}>{children}</Piece>
  )
  const ctl = phase === 'packed' ? 'just show me everything' : busy ? 'skip animation' : 'Pack it up'
  const words = note ? (note.id === 'charm' ? charmNote : items.find(i => i.id === note.id)?.note) : undefined

  return (
    <div ref={wrap} className={`bag-wrap ${phase}`}>
      <div className="hero-text">{children}</div>
      <p className="sr-only" aria-live="polite">{MESSAGES[phase]}</p>

      <div ref={table} className={`table ${phase}${tidying ? ' tidying' : ''}${open && words ? ' noted' : ''}`}>
        <p className="sr-only">Beside the headline is my bag: the things I carry, and what each says about how I work. {open
          ? phone ? 'Tap anything to read its note.' : 'Each thing has a handwritten note. You can also pick things up: drag them, or focus them and use the arrow keys.'
          : 'Open the bag to tip everything out onto the page.'}</p>

        {piece('purse', open ? 'My bag. Pack everything back in' : 'My bag. Open it to tip everything out', 'cut purse', <>
          <PurseArt swing={swing} onEnter={() => setSwing(s => s + 1)} />
          {open && (
            <button type="button" className="charm" aria-label={`The strawberry charm. ${charmNote}`}
              style={{ left: `${CHARM.left}%`, top: `${CHARM.top}%`, width: `${CHARM.width}%`, height: `${CHARM.height}%` }}
              onPointerEnter={e => { if (e.pointerType !== 'touch') { setSwing(s => s + 1); show('charm') } }}
              onPointerLeave={e => { if (e.pointerType !== 'touch') hideSoon('charm') }}
              onFocus={() => show('charm')} onBlur={() => hideSoon('charm')}
              onClick={() => { setSwing(s => s + 1); setNote(p => (p?.id === 'charm' && p.pinned ? null : { id: 'charm', pinned: true })) }} />
          )}
        </>, phase === 'packed' ? { button: true, onActivate: unpack } : open ? { button: true, onActivate: pack } : {})}

        <button ref={hint} type="button" className="hint" onClick={unpack} tabIndex={phase === 'packed' ? 0 : -1} aria-hidden={phase !== 'packed'}>
          <svg viewBox="0 0 30 30" aria-hidden="true"><path d="M5 26C7 17 12 10 23 6" /><path d="M16 4.5 23.5 6l-3 6.5" /></svg>
          <span>Unpack me</span>
        </button>

        {items.map((it, n) => piece(it.id, `${it.caption[0].toUpperCase()}${it.caption.slice(1)}. ${it.note}`, `item cut${it.fx ? ` fx-${it.fx}` : ''}${note?.id === it.id ? ' on' : ''}`, <>
          {it.art
            ? <img src={`${ART}${it.art}-760.webp`} srcSet={`${ART}${it.art}-420.webp 420w, ${ART}${it.art}-760.webp 760w`}
                sizes={`(min-width: 761px) ${Math.round(12 * (it.scale ?? 1))}vw, ${Math.round(28 * (it.phoneScale ?? it.scale ?? 1))}vw`}
                width={it.w} height={it.h} alt="" draggable={false} decoding="async" fetchPriority="low" />
            : <span className="booth" aria-hidden="true"><i>photo</i><i>to</i><i>come</i></span>}
          <span className="cap">{it.caption}</span>
          {it.art && <Fx kind={it.fx} img={`${ART}${it.art}-420.webp`} ratio={`${it.w} / ${it.h}`} />}
        </>, { scale: it.scale, phoneScale: it.phoneScale, button: open, onActivate: el => activate(it.id, el), hover: n % 2 ? -2.5 : 2.5,
          ...(open ? { onPeek: (on: boolean) => (on ? show(it.id) : hideSoon(it.id)) } : {}) }))}

        {piece('biz', `Business card. ${bizHover}`, 'biz', <>
          <b>{person.name}</b>
          <span>{person.role}</span>
          <span className="biz-open">{person.openTo}</span>
          <span className="biz-links">
            <a href={`mailto:${person.email}`}>{person.email}</a>
            <span><a href={person.linkedin} target="_blank" rel="noopener">linkedin</a> · <a href={person.github} target="_blank" rel="noopener">github</a> · <a href={person.resume} target="_blank" rel="noopener">résumé</a></span>
          </span>
          <span className="tip" aria-hidden="true">{bizHover}</span>
        </>)}
      </div>

      <div className="bag-ctl">
        {open && <a className="all-work" href="#work">explore all my work →</a>}
        <button type="button" className={open ? 'pack' : undefined} onClick={open ? pack : skip}>{ctl}</button>
        {!phone && open && <button type="button" onClick={tidy} disabled={!Object.keys(moved).length}>tidy up</button>}
      </div>

      {open && note && words && (
        <div ref={noteEl} key={note.id} className="note-ink" aria-hidden="true">
          <svg><path pathLength={1} /><path pathLength={1} /></svg>
          <p>{words}</p>
        </div>
      )}
    </div>
  )
}

/* Each thing's own little moment, drawn in pencil and pink on hover or focus (or a tap on phones). */
const star = (x: number, y: number, r: number) =>
  `M${x} ${y - r}C${x + r * .15} ${y - r * .25} ${x + r * .25} ${y - r * .15} ${x + r} ${y}C${x + r * .25} ${y + r * .15} ${x + r * .15} ${y + r * .25} ${x} ${y + r}C${x - r * .15} ${y + r * .25} ${x - r * .25} ${y + r * .15} ${x - r} ${y}C${x - r * .25} ${y - r * .15} ${x - r * .15} ${y - r * .25} ${x} ${y - r}Z`
function Fx({ kind, img, ratio }: { kind?: string; img: string; ratio: string }) {
  const d = (i: number) => ({ ['--d' as string]: `${i * 70}ms` })
  switch (kind) {
    case 'glint': return <span className="fx glint" aria-hidden="true" style={{ aspectRatio: ratio, WebkitMaskImage: `url(${img})`, maskImage: `url(${img})` }} />
    case 'flash': return <span className="fx flash" aria-hidden="true" style={{ aspectRatio: ratio }} />
    case 'sparkle': return (
      <svg className="fx sparkle" viewBox="0 0 60 60" aria-hidden="true">
        <path pathLength={1} style={d(0)} d={star(36, 22, 14)} /><path pathLength={1} style={d(2)} d={star(14, 40, 7)} /><path pathLength={1} style={d(3)} d={star(50, 48, 5)} />
      </svg>)
    case 'waves': return (
      <svg className="fx waves" viewBox="0 0 40 60" aria-hidden="true">
        <path pathLength={1} style={d(0)} d="M6 22q7 8 0 16" /><path pathLength={1} style={d(2)} d="M14 15q12 15 0 30" /><path pathLength={1} style={d(4)} d="M22 8q17 22 0 44" />
      </svg>)
    default: return null
  }
}

function PurseArt({ swing, onEnter }: { swing: number; onEnter: () => void }) {
  return (
    <img
      className={swing ? 'swing' : ''}
      key={swing}
      src={`${ART}tote-cut-1100.webp`}
      srcSet={`${ART}tote-cut-640.webp 640w, ${ART}tote-cut-1100.webp 1100w`}
      sizes="(min-width: 761px) 28vw, 90vw"
      width={1100} height={1130}
      alt="My bag: an open canvas tote with a long strap and a strawberry charm, drawn in ink."
      draggable={false}
      decoding="async"
      fetchPriority="high"
      onPointerEnter={onEnter}
    />
  )
}

type PieceProps = {
  id: string; label: string; kind: string; at: Spot; scale?: number; phoneScale?: number; draggable: boolean
  onMove: (id: string, s: Spot) => void; top: React.MutableRefObject<number>; children: ReactNode
  button?: boolean; onActivate?: (el: HTMLElement) => void; hover?: number; yUnit?: 'u' | 'vw'
  onPeek?: (on: boolean) => void
}

/* One thing on the table. Once unpacked: click (or Enter) opens it; drag it (it lifts while held), or use the arrow keys.
   A drag only starts after the pointer moves a few pixels, so a click is still a click. */
function Piece({ id, label, kind, at, scale, phoneScale, draggable, onMove, top, children, button, onActivate, hover, yUnit = 'u', onPeek }: PieceProps) {
  const el = useRef<HTMLDivElement>(null)
  const [held, setHeld] = useState(false)
  const [z, setZ] = useState(0)
  const drag = useRef<{ x: number; y: number; ox: number; oy: number; on: boolean; id: number } | null>(null)
  const dragged = useRef(false)

  const raise = () => setZ(++top.current)
  const onDown = (e: React.PointerEvent) => {
    dragged.current = false
    if (!draggable || e.button !== 0 || (e.target as HTMLElement).closest('a,button')) return
    const p = el.current!.getBoundingClientRect()
    drag.current = { x: e.clientX, y: e.clientY, ox: e.clientX - p.left, oy: e.clientY - p.top, on: false, id: e.pointerId }
  }
  const onMoveP = (e: React.PointerEvent) => {
    const d = drag.current; if (!d) return
    if (!d.on) {
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return
      d.on = true; setHeld(true); raise(); el.current!.setPointerCapture(d.id); onPeek?.(false)
    }
    const t = el.current!.offsetParent!.getBoundingClientRect()
    const y = e.clientY - d.oy - t.top
    onMove(id, { x: ((e.clientX - d.ox - t.left) / t.width) * 100, y: yUnit === 'u' ? y / (t.width / W) : y / (innerWidth / 100), r: at.r, abs: yUnit === 'u' })
  }
  const onUp = () => { if (drag.current?.on) { dragged.current = true; setHeld(false); onMove(id, { ...at, r: at.r + (Math.random() * 6 - 3) }) } drag.current = null }
  const onClick = (e: React.MouseEvent) => {
    if (dragged.current) { dragged.current = false; return }
    if (button && onActivate && !(e.target as HTMLElement).closest('a,button')) onActivate(el.current!)
  }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.target !== el.current) return
    if (button && onActivate && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onActivate(el.current!); return }
    if (!draggable) return
    const k = { ArrowLeft: [-1.5, 0], ArrowRight: [1.5, 0], ArrowUp: [0, -1.5], ArrowDown: [0, 1.5] }[e.key]
    if (!k) return
    const y = yUnit === 'u' ? el.current!.offsetTop / (el.current!.offsetParent!.clientWidth / W) : at.y
    e.preventDefault(); raise(); onMove(id, { ...at, x: at.x + k[0], y: y + k[1], abs: yUnit === 'u' })
  }

  return (
    <div
      ref={el}
      className={`piece ${kind}${held ? ' held' : ''}${button ? ' pressable' : ''}`}
      data-id={id}
      role={button ? 'button' : 'group'}
      aria-label={label}
      tabIndex={draggable || button ? 0 : undefined}
      style={{ left: `${at.x}%`,
        top: yUnit === 'vw' ? `${at.y}vw` : at.abs ? `calc(var(--u) * ${at.y})`
          : id === 'purse' ? 'calc((var(--band) - var(--u) * 37.5) / 2)' : `calc(var(--band) + var(--u) * ${at.y - BAND})`, ['--r' as string]: `${at.r}deg`, ['--s' as string]: scale, ['--sp' as string]: phoneScale,
        ['--hr' as string]: hover ? `${hover}deg` : undefined, zIndex: z || undefined }}
      onPointerDown={onDown} onPointerMove={onMoveP} onPointerUp={onUp} onPointerCancel={onUp}
      onPointerEnter={e => { if (onPeek && e.pointerType !== 'touch' && !drag.current?.on) onPeek(true) }}
      onPointerLeave={e => { if (onPeek && e.pointerType !== 'touch') onPeek(false) }}
      onClick={onClick} onKeyDown={onKey}
      onFocus={e => { if (draggable) raise(); if (onPeek && e.target === el.current) onPeek(true) }}
      onBlur={e => { if (onPeek && e.target === el.current) onPeek(false) }}
    ><div className="fly">{children}</div></div>
  )
}
