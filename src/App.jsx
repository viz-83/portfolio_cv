import { useEffect, useRef, useState } from 'react'
import {
  motion,
  MotionConfig,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
  useMotionValueEvent,
  useVelocity,
  useAnimationFrame,
  AnimatePresence,
} from 'framer-motion'
import { profile, focus, experience, skills, achievements, education, certs } from './data'

const ease = [0.22, 1, 0.36, 1]

const Reveal = ({ children, delay = 0, className = '', y = 24 }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-80px' }}
    transition={{ duration: 0.8, delay, ease }}
  >
    {children}
  </motion.div>
)

function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const toggle = () => {
    const next = !dark
    document.documentElement.classList.toggle('dark', next)
    try { localStorage.setItem('theme', next ? 'dark' : 'light') } catch (e) { /* ignore */ }
    setDark(next)
  }
  return [dark, toggle]
}

function ThemeToggle({ dark, toggle }) {
  return (
    <motion.button
      onClick={toggle}
      whileTap={{ scale: 0.88, rotate: 20 }}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="flex h-9 w-9 items-center justify-center rounded-full text-fg/70 transition-colors hover:bg-fg/[0.07] hover:text-fg"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.svg
          key={dark ? 'moon' : 'sun'}
          initial={{ opacity: 0, rotate: -90, scale: 0.5 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 90, scale: 0.5 }}
          transition={{ duration: 0.25 }}
          width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        >
          {dark ? (
            <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
          ) : (
            <>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </>
          )}
        </motion.svg>
      </AnimatePresence>
    </motion.button>
  )
}

function Logo({ company, domain, size = 40 }) {
  const [failed, setFailed] = useState(false)
  const initials = company.split(/[\s&.]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
  return (
    <span
      style={{ width: size, height: size }}
      className="flex flex-none items-center justify-center overflow-hidden rounded-xl bg-white ring-1 ring-black/5"
    >
      {domain && !failed ? (
        <img
          src={`https://www.google.com/s2/favicons?domain=${domain}&sz=128`}
          alt={`${company} logo`}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-[70%] w-[70%] object-contain"
        />
      ) : (
        <span className="serif text-lg text-neutral-700">{initials}</span>
      )}
    </span>
  )
}

const Spot = ({ children, className = '' }) => {
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return (
    <div onMouseMove={move} className={`spot ${className}`}>
      <div className="relative">{children}</div>
    </div>
  )
}

const card = 'rounded-2xl border border-fg/10 bg-panel'

/* 3D tilt that follows the cursor */
function Tilt({ children, className = '', max = 6 }) {
  const ref = useRef(null)
  const rx = useSpring(0, { stiffness: 180, damping: 18 })
  const ry = useSpring(0, { stiffness: 180, damping: 18 })
  const move = (e) => {
    const r = ref.current.getBoundingClientRect()
    ry.set(((e.clientX - r.left) / r.width - 0.5) * max * 2)
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * max * 2)
  }
  const leave = () => {
    rx.set(0)
    ry.set(0)
  }
  return (
    <motion.div
      ref={ref}
      onMouseMove={move}
      onMouseLeave={leave}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/* Pulls its child toward the cursor */
function Magnetic({ children, strength = 0.35 }) {
  const ref = useRef(null)
  const x = useSpring(0, { stiffness: 220, damping: 15 })
  const y = useSpring(0, { stiffness: 220, damping: 15 })
  const move = (e) => {
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * strength)
    y.set((e.clientY - (r.top + r.height / 2)) * strength)
  }
  const leave = () => {
    x.set(0)
    y.set(0)
  }
  return (
    <motion.div ref={ref} onMouseMove={move} onMouseLeave={leave} style={{ x, y }} className="inline-block">
      {children}
    </motion.div>
  )
}

/* Dot + trailing ring that grows over anything clickable (mouse only) */
function Cursor() {
  const [enabled] = useState(() => window.matchMedia('(pointer: fine)').matches)
  const [hover, setHover] = useState(false)
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const rx = useSpring(x, { stiffness: 350, damping: 30 })
  const ry = useSpring(y, { stiffness: 350, damping: 30 })
  useEffect(() => {
    if (!enabled) return
    const move = (e) => {
      x.set(e.clientX)
      y.set(e.clientY)
      setHover(!!e.target.closest?.('a, button'))
    }
    window.addEventListener('mousemove', move)
    return () => window.removeEventListener('mousemove', move)
  }, [enabled, x, y])
  if (!enabled) return null
  return (
    <>
      <motion.div
        style={{ x, y }}
        className="pointer-events-none fixed top-0 left-0 z-[70] -mt-1 -ml-1 h-2 w-2 rounded-full bg-accent"
      />
      <motion.div
        style={{ x: rx, y: ry }}
        animate={{ scale: hover ? 1.9 : 1, opacity: hover ? 1 : 0.45 }}
        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        className="pointer-events-none fixed top-0 left-0 z-[70] -mt-4 -ml-4 h-8 w-8 rounded-full border border-accent"
      />
    </>
  )
}

/* Staggered pop-in for chip lists */
const chipList = { hidden: {}, show: { transition: { staggerChildren: 0.04 } } }
const chip = {
  hidden: { opacity: 0, y: 10, scale: 0.9 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease } },
}

function BackToTop() {
  const { scrollY } = useScroll()
  const [show, setShow] = useState(false)
  useMotionValueEvent(scrollY, 'change', (v) => setShow(v > 700))
  return (
    <AnimatePresence>
      {show && (
        <motion.a
          href="#top"
          aria-label="Back to top"
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 20 }}
          whileHover={{ y: -4 }}
          whileTap={{ scale: 0.9 }}
          className="fixed right-5 bottom-5 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-fg text-ink shadow-lg"
        >
          ↑
        </motion.a>
      )}
    </AnimatePresence>
  )
}

function Section({ id, num, eyebrow, title, children }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const numY = useTransform(scrollYProgress, [0, 1], [80, -80])
  return (
    <section id={id} ref={ref} className="relative overflow-hidden border-t border-fg/10">
      <motion.span
        aria-hidden
        style={{ y: numY }}
        className="serif pointer-events-none absolute top-10 right-4 text-[9rem] leading-none text-fg/[0.04] select-none md:right-10 md:text-[14rem]"
      >
        {num}
      </motion.span>
      <div className="relative mx-auto max-w-6xl px-6 py-20 md:px-8 md:py-28">
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }}>
          <motion.p
            variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } } }}
            className="flex items-center gap-3 font-mono text-xs font-medium tracking-[0.18em] text-fg/65 uppercase"
          >
            <span className="text-accent">{num}</span>
            <motion.span
              variants={{ hidden: { width: 0 }, show: { width: 24, transition: { delay: 0.2, duration: 0.6, ease } } }}
              className="h-px bg-fg/25"
            />
            {eyebrow}
          </motion.p>
          <motion.h2
            variants={{
              hidden: { opacity: 0, y: 40, clipPath: 'inset(0 0 100% 0)' },
              show: { opacity: 1, y: 0, clipPath: 'inset(0 0 -10% 0)', transition: { delay: 0.1, duration: 1, ease } },
            }}
            className="serif mt-5 max-w-3xl text-4xl leading-[1.08] md:text-[3.5rem]"
          >
            {title}
          </motion.h2>
        </motion.div>
        <div className="mt-12 md:mt-14">{children}</div>
      </div>
    </section>
  )
}

const links = [
  ['about', 'About'],
  ['experience', 'Experience'],
  ['skills', 'Skills'],
  ['recognition', 'Recognition'],
  ['contact', 'Contact'],
]

function Nav({ dark, toggle }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const [hidden, setHidden] = useState(false)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (v) => {
    const prev = scrollY.getPrevious() ?? 0
    setHidden(v > prev && v > 300 && !open)
  })
  useEffect(() => {
    const obs = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    links.forEach(([id]) => {
      const el = document.getElementById(id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [])
  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: hidden ? -100 : 0, opacity: 1 }}
      transition={{ duration: 0.5, ease }}
      className="fixed inset-x-0 top-4 z-40 flex justify-center px-4"
    >
      <nav className="flex w-full max-w-3xl items-center justify-between rounded-full border border-fg/10 bg-panel/75 py-1.5 pr-1.5 pl-2 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.25)] backdrop-blur-xl">
        <a href="#top" className="flex items-center gap-2.5 pr-2">
          <motion.span
            whileHover={{ rotate: 360 }}
            transition={{ duration: 0.6, ease }}
            className="serif flex h-8 w-8 items-center justify-center rounded-full bg-fg text-lg text-ink"
          >
            C
          </motion.span>
          <span className="text-sm font-semibold">Chirag V</span>
        </a>
        <ul className="hidden md:flex">
          {links.map(([id, label]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className={`relative block rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                  active === id ? 'text-fg' : 'text-fg/65 hover:text-fg'
                }`}
              >
                {active === id && (
                  <motion.span
                    layoutId="pill"
                    className="absolute inset-0 rounded-full bg-fg/[0.07]"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative">{label}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1">
          <ThemeToggle dark={dark} toggle={toggle} />
          <button
            onClick={() => setOpen(!open)}
            aria-label="Menu"
            aria-expanded={open}
            className="rounded-full px-3 py-1.5 text-sm text-fg/70 hover:bg-fg/[0.07] md:hidden"
          >
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-16 w-[calc(100%-2rem)] max-w-3xl rounded-2xl border border-fg/10 bg-panel p-2 shadow-xl md:hidden"
          >
            {links.map(([id, label]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-4 py-3 text-fg/80 hover:bg-fg/5"
                >
                  {label}
                </a>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.header>
  )
}

function ProfileCard() {
  const rows = [
    ['Current', 'Market Data Operation Analyst', 'TRG Screen · Client: Oppenheimer & Co.'],
    ['Previously', 'Financial Analysis & Journal Ledger', 'AT&T · APAC & EMEA'],
    ['Education', 'Master of Commerce (M.Com)', 'Dayananda Sagar Institution'],
    ['Core tools', 'SAP Business Objects · Power BI · Excel', null],
  ]
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.8, duration: 1, ease }}
      className="hidden lg:block"
    >
      <Tilt>
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className={`${card} overflow-hidden shadow-[0_30px_80px_-30px_rgba(0,0,0,0.35)]`}
      >
        <div className="flex items-center justify-between border-b border-fg/10 px-6 py-4">
          <span className="font-mono text-[11px] font-medium tracking-[0.18em] text-fg/55 uppercase">Profile</span>
          <span className="flex items-center gap-2 text-xs text-fg/65">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            {profile.location}
          </span>
        </div>
        <dl>
          {rows.map(([k, v, sub], i) => (
            <motion.div
              key={k}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1 + i * 0.1, duration: 0.6, ease }}
              className="grid grid-cols-[96px_1fr] gap-4 border-b border-fg/10 px-6 py-4 transition-colors last:border-b-0 hover:bg-fg/[0.03]"
            >
              <dt className="pt-0.5 font-mono text-[11px] tracking-wider text-fg/55 uppercase">{k}</dt>
              <dd>
                <p className="font-semibold leading-snug">{v}</p>
                {sub && <p className="mt-0.5 text-sm text-fg/65">{sub}</p>}
              </dd>
            </motion.div>
          ))}
        </dl>
      </motion.div>
      </Tilt>
    </motion.div>
  )
}

function Hero() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const textY = useTransform(scrollYProgress, [0, 1], [0, 160])
  const cardY = useTransform(scrollYProgress, [0, 1], [0, -90])
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const washScale = useTransform(scrollYProgress, [0, 1], [1, 1.35])
  return (
    <section id="top" ref={ref} className="relative overflow-hidden">
      <motion.div style={{ scale: washScale }} className="wash absolute inset-0" />
      <div className="rule-grid absolute inset-0" />
      <div className="relative mx-auto max-w-6xl px-6 pt-32 pb-14 md:px-8 md:pt-40">
        <div className="grid items-center gap-16 lg:grid-cols-[1.3fr_1fr]">
          <motion.div style={{ y: textY, opacity: fade }}>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.7, ease }}
              className="inline-flex items-center gap-2.5 rounded-full border border-fg/10 bg-panel/70 py-1.5 pr-4 pl-3 text-sm text-fg/70"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              Open to FP&amp;A roles · {profile.location}
            </motion.p>

            <h1 className="mt-8">
              <span className="block overflow-hidden">
                <motion.span
                  className="serif block text-6xl leading-[0.98] md:text-8xl lg:text-[7.5rem]"
                  initial={{ y: '105%' }}
                  animate={{ y: 0 }}
                  transition={{ delay: 0.3, duration: 1, ease }}
                >
                  {'Chirag'.split('').map((ch, k) => (
                    <motion.span
                      key={k}
                      whileHover={{ y: -14 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 12 }}
                      className="inline-block cursor-default transition-colors duration-200 hover:text-accent"
                    >
                      {ch}
                    </motion.span>
                  ))}{' '}
                  <motion.span
                    whileHover={{ rotate: -8, scale: 1.1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 10 }}
                    className="serif-i inline-block cursor-default"
                  >
                    V.
                  </motion.span>
                </motion.span>
              </span>
              <span className="mt-5 block overflow-hidden">
                <motion.span
                  className="block text-xl font-semibold tracking-tight text-fg/80 md:text-2xl"
                  initial={{ y: '105%' }}
                  animate={{ y: 0 }}
                  transition={{ delay: 0.5, duration: 0.9, ease }}
                >
                  {profile.role}
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.75, duration: 0.8, ease }}
              className="mt-6 max-w-lg text-lg leading-relaxed text-fg/70"
            >
              {profile.tagline}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.8, ease }}
              className="mt-10 flex flex-wrap items-center gap-3"
            >
              <Magnetic>
                <motion.a
                  whileTap={{ scale: 0.95 }}
                  href="#contact"
                  className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-fg px-6 py-3 text-sm font-semibold text-ink"
                >
                  <span className="absolute inset-0 translate-y-full rounded-full bg-accent transition-transform duration-300 ease-out group-hover:translate-y-0" />
                  <span className="relative">Get in touch</span>
                  <span className="relative transition-transform group-hover:translate-x-1">→</span>
                </motion.a>
              </Magnetic>
              <Magnetic>
                <motion.a
                  whileTap={{ scale: 0.95 }}
                  href="#experience"
                  className="inline-block rounded-full border border-fg/15 px-6 py-3 text-sm font-semibold text-fg/85 transition-colors hover:border-fg/40 hover:bg-fg/5"
                >
                  View experience
                </motion.a>
              </Magnetic>
            </motion.div>
          </motion.div>
          <motion.div style={{ y: cardY }}>
            <ProfileCard />
          </motion.div>
        </div>

        {/* Companies, straight from the experience list */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.9, ease }}
          className="mt-16 border-t border-fg/10 pt-8 md:mt-20"
        >
          <p className="font-mono text-xs font-medium tracking-[0.18em] text-fg/55 uppercase">Experience at</p>
          <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {experience.filter((j) => j.domain).map((j) => (
              <li key={j.company}>
                <motion.a
                  href="#experience"
                  whileHover="hover"
                  className="flex items-center gap-3 text-fg/75 transition-colors hover:text-fg"
                >
                  <motion.span variants={{ hover: { rotate: -10, scale: 1.12 } }} transition={{ type: 'spring', stiffness: 300, damping: 12 }}>
                    <Logo company={j.company} domain={j.domain} size={36} />
                  </motion.span>
                  <span>
                    <span className="block font-semibold">{j.company}</span>
                    <span className="block font-mono text-[11px] text-fg/55">{j.period}</span>
                  </span>
                </motion.a>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  )
}

function Ticker() {
  const items = ['FP&A', 'Variance Analysis', 'Budget vs Actual', 'Budgeting & Forecasting', 'Month-end Close', 'Cost Center Reporting', 'Power BI', 'SAP Business Objects', 'Excel', 'General Ledger', 'Accruals', 'Reconciliations', 'Audit Support']
  const base = useMotionValue(0)
  const { scrollY } = useScroll()
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 })
  const boost = useTransform(velocity, [-1000, 0, 1000], [4, 0, 4], { clamp: false })
  const paused = useRef(false)
  useAnimationFrame((_, delta) => {
    if (paused.current) return
    const step = 2.2 * (delta / 1000) * (1 + Math.abs(boost.get()))
    let next = base.get() - step
    if (next <= -50) next += 50
    base.set(next)
  })
  const x = useTransform(base, (v) => `${v}%`)
  return (
    <div
      className="relative overflow-hidden border-t border-fg/10 bg-fg text-ink"
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
    >
      <motion.div style={{ x }} className="flex w-max py-3.5 whitespace-nowrap">
        {[...items, ...items].map((t, i) => (
          <span key={i} className="flex items-center font-mono text-xs tracking-[0.16em] uppercase">
            <span className="px-6 transition-colors hover:text-accent">{t}</span>
            <span className={i % 3 === 1 ? 'text-[var(--tick-down)]' : 'text-[var(--tick-up)]'}>{i % 3 === 1 ? '▼' : '▲'}</span>
          </span>
        ))}
      </motion.div>
    </div>
  )
}

function About() {
  return (
    <Section id="about" num="01" eyebrow="About" title={<>Numbers you can <span className="serif-i">trust,</span> delivered on time.</>}>
      <Reveal>
        <p className="max-w-3xl text-lg leading-relaxed text-fg/75 md:text-xl md:leading-relaxed">{profile.summary}</p>
      </Reveal>
      <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-fg/10 bg-fg/10 md:grid-cols-3">
        {focus.map((f, i) => (
          <Reveal key={f.title} delay={i * 0.08} className="group relative bg-panel">
            <span className="absolute inset-x-0 top-0 z-10 h-0.5 origin-left scale-x-0 bg-accent transition-transform duration-500 ease-out group-hover:scale-x-100" />
            <Spot className="h-full p-7 md:p-8">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-accent/30 font-mono text-xs text-accent transition-all duration-500 group-hover:rotate-[360deg] group-hover:bg-accent group-hover:text-ink">
                0{i + 1}
              </span>
              <h3 className="mt-6 text-lg font-semibold tracking-tight transition-transform duration-300 group-hover:translate-x-1">{f.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-fg/70">{f.text}</p>
            </Spot>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

function Experience() {
  const [i, setI] = useState(0)
  const job = experience[i]
  return (
    <Section id="experience" num="02" eyebrow="Experience" title={<>7+ years across <span className="serif-i">global</span> finance teams.</>}>
      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <div role="tablist" aria-label="Companies" className="-mx-6 flex gap-1 overflow-x-auto px-6 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
          {experience.map((j, k) => (
            <button
              key={j.company}
              role="tab"
              aria-selected={i === k}
              onClick={() => setI(k)}
              className={`relative flex-none rounded-xl px-3 py-2.5 text-left transition-colors ${
                i === k ? 'text-fg' : 'text-fg/65 hover:bg-fg/[0.04] hover:text-fg'
              }`}
            >
              {i === k && (
                <motion.span
                  layoutId="tab"
                  className="absolute inset-0 rounded-xl border border-fg/10 bg-panel shadow-sm"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <span className="relative flex items-center gap-3">
                <motion.span whileHover={{ rotate: -8, scale: 1.1 }} transition={{ type: 'spring', stiffness: 300, damping: 12 }}>
                  <Logo company={j.company} domain={j.domain} size={32} />
                </motion.span>
                <span className="pr-2">
                  <span className="block text-sm font-semibold whitespace-nowrap">{j.company}</span>
                  <span className="block font-mono text-[11px] text-fg/55">{j.period}</span>
                </span>
              </span>
            </button>
          ))}
        </div>

        <Spot className={`${card} min-h-[420px] p-7 md:p-10`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={i}
              initial={{ opacity: 0, x: 30, filter: 'blur(4px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: -30, filter: 'blur(4px)' }}
              transition={{ duration: 0.35, ease }}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <motion.span
                    initial={{ scale: 0.6, rotate: -15 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 14 }}
                  >
                    <Logo company={job.company} domain={job.domain} size={52} />
                  </motion.span>
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight md:text-2xl">{job.role}</h3>
                    <p className="mt-0.5 text-fg/70">{job.company}</p>
                  </div>
                </div>
                <span className="rounded-full border border-fg/10 px-3 py-1 font-mono text-xs text-fg/65">{job.period}</span>
              </div>
              <div className="mt-5 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-fg/[0.06] px-3 py-1 text-fg/65">{job.place}</span>
                {job.client && <span className="rounded-full bg-accent/10 px-3 py-1 text-accent">{job.client}</span>}
              </div>
              <ul className="mt-8 space-y-4 border-t border-fg/10 pt-8">
                {job.points.map((p, j) => (
                  <motion.li
                    key={j}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.08 + j * 0.06, duration: 0.45, ease }}
                    className="group/li flex gap-4 leading-relaxed text-fg/70 transition-colors hover:text-fg"
                  >
                    <span className="mt-[0.7em] h-px w-3 flex-none bg-accent transition-all duration-300 group-hover/li:w-6" />
                    <span>{p}</span>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </Spot>
      </div>
    </Section>
  )
}

function Skills() {
  return (
    <Section id="skills" num="03" eyebrow="Skills" title={<>The <span className="serif-i">toolkit.</span></>}>
      <div className="border-t border-fg/10">
        {skills.map((g, i) => (
          <motion.div
            key={g.group}
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.7, delay: i * 0.06, ease }}
            className="group grid gap-4 border-b border-fg/10 py-7 transition-colors hover:bg-fg/[0.02] md:grid-cols-[260px_1fr] md:gap-10"
          >
            <h3 className="flex items-baseline gap-3 font-semibold transition-transform duration-300 group-hover:translate-x-2">
              <span className="font-mono text-xs text-fg/40 transition-colors group-hover:text-accent">0{i + 1}</span>
              {g.group}
            </h3>
            <motion.div
              variants={chipList}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-60px' }}
              className="flex flex-wrap gap-2"
            >
              {g.items.map((s) => (
                <motion.span
                  key={s}
                  variants={chip}
                  whileHover={{ y: -4, scale: 1.05 }}
                  className="cursor-default rounded-full border border-fg/10 bg-panel px-3.5 py-1.5 text-sm text-fg/75 transition-colors hover:border-accent/60 hover:text-accent hover:shadow-[0_6px_20px_-8px_var(--accent)]"
                >
                  {s}
                </motion.span>
              ))}
            </motion.div>
          </motion.div>
        ))}
      </div>
    </Section>
  )
}

const Medal = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="9" r="6" />
    <path d="M8.5 14 7 22l5-3 5 3-1.5-8" />
  </svg>
)

function Recognition() {
  return (
    <Section id="recognition" num="04" eyebrow="Recognition" title={<>Awards, education &amp; <span className="serif-i">learning.</span></>}>
      <div className="grid gap-5 md:grid-cols-2">
        {achievements.map((a, i) => (
          <Reveal key={a.title} delay={i * 0.1}>
            <Tilt className="h-full">
            <Spot className={`${card} group h-full p-7 transition-colors hover:border-accent2/40 md:p-8`}>
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent2/12 text-accent2 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-[-12deg]">
                <Medal />
              </span>
              <h3 className="mt-6 text-lg font-semibold tracking-tight">{a.title}</h3>
              <p className="mt-2 leading-relaxed text-fg/70">{a.text}</p>
            </Spot>
            </Tilt>
          </Reveal>
        ))}
      </div>

      <div className="mt-16 grid gap-12 md:grid-cols-2">
        <Reveal>
          <h3 className="font-mono text-xs font-medium tracking-[0.18em] text-fg/65 uppercase">Education</h3>
          <div className="mt-5 border-t border-fg/10">
            {education.map((e) => (
              <div key={e.title} className="flex items-baseline justify-between gap-4 border-b border-fg/10 py-5 transition-all duration-300 hover:bg-fg/[0.03] hover:px-3">
                <div>
                  <p className="font-semibold">{e.title}</p>
                  <p className="mt-0.5 text-sm text-fg/65">{e.place}</p>
                </div>
                <p className="font-mono text-xs whitespace-nowrap text-fg/55">{e.period}</p>
              </div>
            ))}
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <h3 className="font-mono text-xs font-medium tracking-[0.18em] text-fg/65 uppercase">Certifications</h3>
          <motion.div
            variants={chipList}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-60px' }}
            className="mt-5 flex flex-wrap gap-2 border-t border-fg/10 pt-5"
          >
            {certs.map((c) => (
              <motion.span
                key={c}
                variants={chip}
                whileHover={{ y: -3 }}
                className="cursor-default rounded-full bg-fg/[0.06] px-3.5 py-1.5 text-sm text-fg/70 transition-colors hover:bg-accent/15 hover:text-accent"
              >
                {c}
              </motion.span>
            ))}
          </motion.div>
        </Reveal>
      </div>
    </Section>
  )
}

function Contact() {
  const items = [
    ['Email', profile.email, `mailto:${profile.email}`],
    ['Phone', profile.phone, `tel:${profile.phone.replace(/\s/g, '')}`],
    ['LinkedIn', 'chirag-v-gowda', profile.linkedin],
  ]
  return (
    <Section id="contact" num="05" eyebrow="Contact" title={<>Let&rsquo;s talk <span className="serif-i">numbers.</span></>}>
      <Reveal>
        <p className="max-w-xl text-xl leading-relaxed text-fg/65">
          Hiring for FP&amp;A, financial reporting or variance analysis? I&rsquo;d love to hear from you.
        </p>
        <a
          href={`mailto:${profile.email}`}
          className="serif group mt-10 inline-flex items-center gap-4 text-3xl break-all md:text-5xl"
        >
          <span className="bg-gradient-to-r from-accent to-accent bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-500 group-hover:bg-[length:100%_2px]">
            {profile.email}
          </span>
          <span className="inline-flex h-12 w-12 flex-none items-center justify-center rounded-full border border-accent/40 text-2xl text-accent transition-all duration-300 group-hover:rotate-45 group-hover:bg-accent group-hover:text-ink md:h-16 md:w-16">↗</span>
        </a>
      </Reveal>
      <div className="mt-14 grid border-t border-fg/10 md:grid-cols-3">
        {items.map(([k, v, href], i) => (
          <Reveal key={k} delay={i * 0.08}>
            <a
              href={href}
              target={k === 'LinkedIn' ? '_blank' : undefined}
              rel="noreferrer"
              className={`group block border-b border-fg/10 py-6 md:border-b-0 ${i > 0 ? 'md:border-l md:pl-7' : ''}`}
            >
              <p className="font-mono text-xs tracking-[0.18em] text-fg/55 uppercase">{k}</p>
              <p className="mt-2 flex items-center justify-between gap-3 break-all text-fg/85 transition-all duration-300 group-hover:translate-x-1 group-hover:text-accent">
                {v}
                <span className="-translate-x-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">→</span>
              </p>
            </a>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

export default function App() {
  const [dark, toggle] = useTheme()
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 25 })
  return (
    <MotionConfig reducedMotion="never">
      <motion.div style={{ scaleX }} className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-accent" />
      <Cursor />
      <BackToTop />
      <Nav dark={dark} toggle={toggle} />
      <main>
        <Hero />
        <Ticker />
        <About />
        <Experience />
        <Skills />
        <Recognition />
        <Contact />
      </main>
      <footer className="border-t border-fg/10">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-2 px-6 py-8 text-sm text-fg/55 md:flex-row md:px-8">
          <p>© {new Date().getFullYear()} {profile.name}</p>
          <p>Built with React, Tailwind CSS &amp; Framer Motion</p>
        </div>
      </footer>
    </MotionConfig>
  )
}
