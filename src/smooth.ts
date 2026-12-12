/* A softer wheel: each notch of a mouse wheel (or flick of a trackpad) eases the page to where it was headed,
   instead of jumping there. The page still scrolls by itself: the keyboard, the scrollbar, links and touch are untouched,
   and taking over from them is immediate. Off for reduced motion and on touch screens. */
export function smoothScroll() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(hover: none)').matches) return
  let target = scrollY, cur = scrollY, raf = 0, last = 0
  const max = () => document.documentElement.scrollHeight - innerHeight
  // a wheel over something that scrolls by itself is left to it
  const inner = (el: Element | null, dy: number) => {
    for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      const s = getComputedStyle(el)
      if (/(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1) {
        if ((dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) || (dy < 0 && el.scrollTop > 0)) return true
      }
    }
    return false
  }
  const step = (now: number) => {
    const dt = Math.min(50, now - (last || now - 16)); last = now
    cur += (target - cur) * (1 - Math.exp(-dt / 95))
    if (Math.abs(target - cur) < 0.5) cur = target
    scrollTo({ top: cur, behavior: 'instant' })
    raf = cur === target ? 0 : requestAnimationFrame(step)
    if (!raf) last = 0
  }
  addEventListener('wheel', e => {
    if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY) || inner(e.target as Element, e.deltaY)) return
    e.preventDefault()
    if (!raf) { target = cur = scrollY }
    const dy = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1)
    target = Math.min(max(), Math.max(0, target + dy))
    if (!raf) raf = requestAnimationFrame(step)
  }, { passive: false })
  // anything else moving the page (keys, scrollbar, a link, the bag's own glide) takes over at once
  addEventListener('scroll', () => { if (raf && Math.abs(scrollY - cur) > 2) { cancelAnimationFrame(raf); raf = 0; last = 0 } if (!raf) target = cur = scrollY }, { passive: true })
}
