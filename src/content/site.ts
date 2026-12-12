/* Every fact the site states lives here, so it can be checked and edited in one place.
   Carried over from the previous site's verified content: no invented metrics, clients or employers. */

export const person = {
  name: 'Farha Sajid',
  role: 'UX/UI designer & creative developer',
  city: 'Atlanta',
  email: 'farha.2.sajid5@gmail.com',
  linkedin: 'https://www.linkedin.com/in/farhasajid',
  github: 'https://github.com/fasajid',
  resume: './resume.pdf', // public/resume.pdf
  openTo: 'Open to UX/UI internships, product roles and freelance',  // Farha's wording, 2026-12-11; the start date shows as a calendar page in the intro
  startMonth: 'Jan', startYear: '2027',
  // DRAFT for Farha to confirm: the point of view comes from the Ascend problem statement, in her words there
  positioning: 'I’m Farha, a UX/UI designer, who believes good design tells people what to do next.',
  // from the résumé: Education, and Work Experience (MIST Atlanta Oct 2025–Oct 2026; Global Career Accelerator × Intel Jul–Oct 2026)
  // shown as stickers under the intro (shape: what it's drawn as, in Stickers.tsx); from the résumé (Education), and Farha's own edits (2026-12-11: MIST note removed, L’Oréal in place of Intel)
  notes: [
    { label: 'Currently', title: 'Marketing student', where: 'Kennesaw State University · BBA, expected Dec 2027', shape: 'cap' },
    { label: 'Previously', title: 'Front-End Developer', where: 'Global Career Accelerator × L’Oréal · 2026', shape: 'browser' },
    { label: 'Certified', title: 'Google UX Design Certificate', where: 'Coursera · 2026', shape: 'cert' },
  ],
}

/** Sources: the previous site's verified copy, the résumé (public/resume.pdf), and the public repos and GitHub Pages
    sites on github.com/fasajid. Nothing here is invented: a field with no source is left out.
    thumb: an actual screenshot in public/shots (name without size; -480/-960.webp), taken from the live page, never retouched.
    live: the project's public page. repo: its GitHub repository. caseStudy: a case-study page, once one exists.
    tracks: the categories it belongs to; the first is where it sits in the All work view, so a project tagged with
    both is listed once there and under each tab it carries.
    outcome: a measured result (shown as one). highlight: a verified fact about what it does.
    line: the one line under its picture, restating a fact above. stat: a measured result, shown in the frame until there are screenshots.
    problem / brief: what it set out to solve (brief: a course or program assignment). solution: what was made. From the case study or the project's README.
    plaque: the museum label in Selected work, all of it restating facts below: role, one sentence, and one outcome or distinguishing feature (handwritten).
    card: the Selected work card. context: who or what it was for; year; outcome: a measured result where there is one,
      otherwise a verified fact about what it does. clip: a short recording in public/clips ({clip}.webm, with {clip}-480/960.webp stills).
      main: its place among the main projects (1 first); without it, it is listed under "More projects".
    tint: the color behind its picture, taken from the project itself.
    ready: false keeps a project here but off the page until it can be published. */
/** study: the project's own page (project.html). Facts from the project's public repo and live page:
    outcome: the one line under the title; facts: role, when (month of Farha's commits), built with, context;
    flow: what the looping clip ({slug}-flow.webm in public/clips) shows; does: what it does, each a fact from the code. */
export type Study = { outcome: string; facts: { role: string; when: string; built: string; context: string }; flow: string; does: string[]; note?: string }
export type Track = 'ux' | 'code'
export type Project = { slug: string; title: string; kind: string; summary: string; role?: string; skills?: string[]
  outcome?: string; highlight?: string; line?: string; stat?: { from: string; to: string; label: string }; soon?: string; thumb?: string; live?: string; repo?: string; caseStudy?: string
  plaque?: { role: string; line: string; note: string }
  card?: { context: string; year: string; outcome: string; metric?: string }; clip?: string; main?: number
  tint: string; problem?: string; brief?: string; solution?: string
  study?: Study
  tracks: Track[]; status: 'live' | 'case study' | 'concept' | 'in progress' | 'built'; ready?: boolean }
export const tracks = [
  { id: 'ux', label: 'UX design', short: 'UX design', heading: 'Things I’ve designed.', note: 'Research, user flows and interfaces.' },
  { id: 'code', label: 'Web development', short: 'Creative development', heading: 'Things I’ve built.', note: 'Designed and coded by me, live on the web.' },
] as const
export const projects: Project[] = [
  { slug: 'ascend', tint: '#FF8F7D', tracks: ['ux'], title: 'Ascend', kind: 'UX research · mobile app', status: 'case study',
    card: { context: 'Mobile app · UX research & design', year: '2026', metric: '60% → 100%', outcome: 'task completion on a key flow, across usability testing rounds' }, clip: 'ascend', main: 1,
    plaque: { role: 'Sole UX/UI designer', line: 'A clear path through college applications for first-generation students.',
      note: 'Task completion rose from 60% to 100% in testing' },
    summary: 'A clear path through college applications for first-generation students.',
    role: 'Sole UX/UI designer · Jul–Oct 2026',
    skills: ['Figma', 'User interviews', 'Usability testing', 'Design system', 'Accessibility'],
    highlight: '5 user interviews and 2 usability studies; 15+ screens across 5 core flows',
    outcome: 'Task completion on a key flow rose from 60% to 100% across usability testing rounds',
    line: 'Task completion up from 60% to 100% in usability testing',
    problem: 'The information about college exists. Figuring out what to do, when to do it, and what matters most is the real challenge.',
    solution: 'A mobile college planner that helps first-generation students understand financial aid, explore colleges, track important tasks, and know what to do next.',
    stat: { from: '60%', to: '100%', label: 'task completion on a key flow, across usability testing rounds' },
    thumb: 'shots/ascend', caseStudy: './ascend.html' },
  { slug: 'pokket', tint: '#F3A6BC', tracks: ['ux'], title: 'Pokket', kind: 'Fintech · UX/UI', status: 'in progress', ready: false,
    summary: 'A banking app designed to make managing money feel simple.',
    soon: 'Case study coming soon' },
  // shown once the client approves it for publication
  { slug: 'seerah', tint: '#B9C8A8', tracks: ['ux'], title: 'Seerah app', kind: 'Client project', status: 'in progress', ready: false,
    summary: 'I’ll share this one once the client approves it for public viewing.' },
  // shown once the UX case study is complete
  { slug: 'atlanta-henna', tint: '#C98A5E', tracks: ['ux'], title: 'Henna by Farha', kind: 'Service design · my own business', status: 'concept', ready: false,
    summary: 'My business runs on DMs. I studied how clients find, choose and book.',
    role: 'Founder and artist since 13 · UX study and proposed concepts' },
  { slug: 'loreal', tint: '#E0B878', tracks: ['code'], title: 'L’Oréal AI Routine Builder', kind: 'Design + front-end', status: 'live',
    card: { context: 'Global Career Accelerator', year: '2026', outcome: 'Routines built from real L’Oréal products, in five languages including right-to-left' }, clip: 'loreal', main: 2,
    plaque: { role: 'UX/UI design & front-end development', line: 'Choose real L’Oréal products and get an AI-generated routine.',
      note: 'Works in five languages' },
    brief: 'Turn a L’Oréal chatbot into a routine builder that knows the products.',
    solution: 'Browse real L’Oréal products, pick the ones you want, and get an AI-generated routine you can ask follow-up questions about. It works in five languages, including right-to-left.',
    thumb: 'shots/loreal', live: 'https://fasajid.github.io/09-prj-loreal-routine-builder/', repo: 'https://github.com/fasajid/09-prj-loreal-routine-builder',
    summary: 'Pick your products, get a routine. In five languages.',
    role: 'UX/UI design & front-end development · Career Accelerator program',
    skills: ['HTML', 'CSS', 'JavaScript', 'Right-to-left layouts'],
    highlight: 'Nine product categories, five languages including right-to-left',
    line: 'Nine product categories, in five languages', caseStudy: './loreal.html',
    // from the repo (index.html, script.js, products.json), Farha's commits Nov 20–21, 2026
    study: { outcome: 'An AI beauty advisor that builds a personal routine from real L’Oréal products, in five languages.',
      facts: { role: 'UX/UI design + front-end', when: 'November 2026', built: 'HTML, CSS, JavaScript, OpenAI API through a Cloudflare Worker', context: 'Global Career Accelerator' },
      flow: 'Picking products, then switching to Arabic: the whole page turns right to left.',
      // the OpenAI project behind the demo's Worker was archived by the program's organization (Dec 2026): Farha chose to say so
      note: 'The AI routine is offline for now. Browsing, picking products and switching languages all still work.',
      does: ['Browse 35 real L’Oréal products across nine categories, with search.', 'Pick the ones you use; your picks are saved in the browser, so they’re still there next visit.', 'Generate a routine from those products, then ask the advisor follow-up questions about it.', 'Read it all in English, French, Spanish, Arabic or Persian. Arabic and Persian lay out right to left.'] } },
  // from the résumé (Global Career Accelerator | Intel Sustainability Experiences)
  { slug: 'intel-timeline', tint: '#2E9C93', tracks: ['code'], title: 'Intel Sustainability Timeline', kind: 'Front-end · responsive web', status: 'live',
    card: { context: 'Global Career Accelerator × Intel', year: '2026', outcome: 'A responsive timeline, with right-to-left language support' },
    plaque: { role: 'Front-end developer', line: 'Intel’s sustainability goals as an interactive timeline.',
      note: 'Reads left to right, or right to left' },
    brief: 'Present Intel’s sustainability goals as an interactive timeline.',
    solution: 'A responsive timeline that adapts from desktop to mobile, with right-to-left language support.',
    thumb: 'shots/intel-timeline', live: 'https://fasajid.github.io/02-prj-intel-sustainability/', repo: 'https://github.com/fasajid/02-prj-intel-sustainability',
    summary: 'A responsive sustainability timeline, with right-to-left language support.',
    role: 'Front-end developer · Global Career Accelerator × Intel · Jul–Oct 2026',
    skills: ['HTML', 'CSS', 'Bootstrap', 'JavaScript'],
    line: 'Responsive, with right-to-left language support' },
  // from the résumé (Projects & Leadership)
  { slug: 'charity-water', tint: '#FFC907', tracks: ['code'], title: 'charity: water Puzzle Game', kind: 'Game design + front-end', status: 'live',
    card: { context: 'Global Career Accelerator', year: '2026', outcome: 'Turn the pipes to bring a village clean water, by mouse, touch or keyboard' }, clip: 'charity-water', main: 4,
    plaque: { role: 'Design & development', line: 'A browser puzzle where you turn pipes to bring a community clean water.',
      note: 'Play by mouse, touch or keyboard' },
    brief: 'Make a browser game inspired by charity: water’s mission to bring clean water to communities.',
    solution: 'A pipe puzzle: rotate the tiles to carry water from the source to the community tap, by mouse, touch or keyboard.',
    thumb: 'shots/charity-water', live: 'https://fasajid.github.io/05-charity-water-game-prototype/', repo: 'https://github.com/fasajid/05-charity-water-game-prototype',
    summary: 'A browser puzzle game, with its gameplay and visual feedback refined through iterative design.',
    role: 'Design & development',
    skills: ['HTML', 'CSS', 'JavaScript', 'AI-assisted development'],
    line: 'Gameplay refined through iterative design', caseStudy: './charity-water.html',
    // from the repo (README.md, script.js), Farha's commits Oct 22–29, 2026
    study: { outcome: 'A pipe puzzle where every turn brings a community closer to clean water.',
      facts: { role: 'Design + front-end', when: 'October 2026', built: 'HTML, CSS, JavaScript, AI-assisted development', context: 'Global Career Accelerator' },
      flow: 'Turning three pipes to connect the source to the tap, then the win screen.',
      does: ['Turn a pipe by clicking, tapping, or pressing Enter or Space.', 'Water fills each pipe in charity: water blue the moment it connects.', 'A leak-free path wins, with your time, moves and up to three stars.', 'Three levels, each named for a real community: Tigray, Ethiopia; Rulindo, Rwanda; and Salima District, Malawi.'] } },
  // from the résumé (Global Career Accelerator | Intel: "a check-in system tracking 3 teams in real time") and its live page
  { slug: 'intel-check-in', tint: '#1E8FE0', tracks: ['code'], title: 'Intel Summit Check-In', kind: 'Front-end · event tool', status: 'live',
    card: { context: 'Global Career Accelerator × Intel', year: '2026', outcome: 'Tracks attendance for three teams in real time' }, clip: 'intel-check-in', main: 3,
    plaque: { role: 'Front-end developer', line: 'Guest check-in for Intel’s sustainability summit.',
      note: 'Tracks three teams in real time' },
    brief: 'Check guests in to Intel’s sustainability summit.',
    solution: 'A check-in app that tracks attendance for three teams in real time.',
    thumb: 'shots/intel-check-in', live: 'https://fasajid.github.io/05-prj-intel-event-check-in/', repo: 'https://github.com/fasajid/05-prj-intel-event-check-in',
    summary: 'Check-in for a sustainability summit, tracking attendance for three teams in real time.',
    role: 'Front-end developer · Global Career Accelerator × Intel · Jul–Oct 2026',
    skills: ['HTML', 'CSS', 'JavaScript'],
    line: 'Three teams’ attendance, tracked in real time', caseStudy: './intel-check-in.html',
    // from the repo (index.html, script.js), Farha's commit Oct 5, 2026
    study: { outcome: 'A summit check-in that tracks three teams toward a 50-guest goal, as people arrive.',
      facts: { role: 'Front-end developer', when: 'October 2026', built: 'HTML, CSS, JavaScript', context: 'Global Career Accelerator × Intel' },
      flow: 'Five guests checking in: each team’s count and the goal bar go up as they do.',
      does: ['Check a guest in with their name and team: Water Wise, Net Zero or Renewables.', 'Each team’s count and the bar toward 50 guests update with every check-in, with a personal welcome.', 'The list of who’s arrived, and the counts, are saved in the browser, so a refresh loses nothing.', 'At 50 guests it announces the team with the most people.'] } },
]
/** projects that can be shown now */
export const shown = projects.filter(p => p.ready !== false)

/* What's in the bag: the things I carry, and what each one says about how I work.
   The bag stands on its own. Projects live in Selected work, which never depends on it. */
/** art: base name of a drawing lifted off its paper (art-src/floor.py) in public/art ({art}-420.webp and -760.webp); w/h: its pixel size;
    placeholder: no picture yet, so an empty photo strip that says so;
    scale: width relative to a standard item (phoneScale: on phones, if different);
    weight: 0 (light, flips far and bounces) to 1 (heavy, drops and thuds): how it falls out of the bag;
    note: the handwritten line it shows; fx: its own little moment on hover (see Fx in Bag.tsx) */
export type Item = { id: string; caption: string; art?: string; placeholder?: boolean; w?: number; h?: number; scale?: number; phoneScale?: number; weight?: number; note: string; fx?: string }
export const items: Item[] = [
  { id: 'item-11', caption: 'laptop', art: 'laptop', w: 1050, h: 962, scale: 2.1, phoneScale: 1.8, weight: 0.95, note: 'Bringing designs to life through code.' },
  { id: 'item-12', caption: 'phone', art: 'phone', w: 1056, h: 997, scale: 1.0, weight: 0.6, note: 'Observing everyday digital experiences.' },
  { id: 'item-3', caption: 'keys', art: 'keys', w: 960, h: 871, scale: 1.1, weight: 0.75, note: 'Unlocking creative solutions.', fx: 'jingle' },
  { id: 'item-2', caption: 'lip conditioner', art: 'lip-cut', w: 596, h: 1041, scale: 0.52, weight: 0.2, note: 'Appreciating the little details.' },
  { id: 'item-5', caption: 'notebook', art: 'notebook-cut', w: 881, h: 1092, scale: 1.25, weight: 0.85, note: 'Curiosity, ideas, and personal growth.' },
  { id: 'item-7', caption: 'earbuds', art: 'earbuds-cut', w: 882, h: 769, scale: 0.82, weight: 0.4, note: 'Listening before designing.', fx: 'waves' },
  { id: 'item-8', caption: 'makeup', art: 'makeup', w: 1070, h: 1289, scale: 0.7, weight: 0.35, note: 'Creativity and personal expression.', fx: 'sparkle' },
  { id: 'item-6', caption: 'camera', art: 'camera', w: 974, h: 852, scale: 1.4, weight: 1, note: 'Photography and visual storytelling.', fx: 'flash' },
  { id: 'item-10', caption: 'sunglasses', art: 'sunglasses', w: 1297, h: 941, scale: 1.2, weight: 0.35, note: 'Exploring different perspectives.', fx: 'glint' },
  { id: 'item-4', caption: 'pen', art: 'pen', w: 1163, h: 607, scale: 1.3, weight: 0.2, note: 'Sketching, experimenting, and iterating.' },
]
/* the strawberry charm on the bag: a small easter egg */
export const charmNote = 'A little pocket of joy.'
export const bizHover = 'Let’s make something meaningful.'
