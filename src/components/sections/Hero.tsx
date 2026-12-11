import { AnimatePresence, motion, type Variants } from 'framer-motion'
import { Briefcase, CalendarCheck, GraduationCap, MapPin, Repeat, type LucideIcon } from 'lucide-react'
import { Cell } from '@/components/notebook/Cell'
import { useCellRun } from '@/components/notebook/cell-context'
import { SPRING } from '@/components/notebook/motion'
import { BrandIcon, CvButton, ModeSwitch, Portrait } from '@/components/ui'
import { useMode } from '@/context/mode'
import { portfolio } from '@/hooks/usePortfolio'
import { QUICK_LINKS } from '@/lib/constants'

const stagger: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } }
const rise: Variants = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: SPRING } }

export function Hero() {
  const { mode } = useMode()
  const code = `from candidats import Candidat\n\nmael = Candidat("${portfolio.profile.name}")\nmael.profil(mode="${mode}")`

  return (
    <section id="accueil" aria-labelledby="accueil-titre" className="mx-auto w-full max-w-5xl px-4 pt-24 pb-12 sm:px-6 md:pt-32 md:pb-20">
      <Cell n={1} code={code} typing runMs={420}>
        <HeroOutput />
      </Cell>
    </section>
  )
}

interface Fact {
  icon: LucideIcon
  label: string
  value: string
  live?: boolean
}

function HeroOutput() {
  const { mode } = useMode()
  const { finished, runId } = useCellRun()
  const { profile } = portfolio
  const facts: Fact[] = [
    { icon: Briefcase, label: 'Je recherche', value: profile.search },
    { icon: CalendarCheck, label: 'Disponibilité', value: profile.availability, live: true },
    { icon: Repeat, label: 'Rythme', value: profile.rhythm },
    { icon: GraduationCap, label: 'Formation', value: profile.status },
    { icon: MapPin, label: 'Lieu', value: `${profile.location} — mobilité : ${profile.mobility}` },
  ]

  return (
    <motion.div key={runId} variants={stagger} initial="hidden" animate={finished ? 'show' : 'hidden'}>
      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_14rem] md:gap-12">
        <div className="min-w-0">
          <motion.h1
            variants={rise}
            id="accueil-titre"
            className="font-mono text-[2.3rem] leading-[1.05] font-bold tracking-tight text-paper sm:text-6xl lg:text-7xl"
          >
            {profile.name}
          </motion.h1>

          <motion.div variants={rise} className="mt-3 min-h-8 overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.p
                key={mode}
                initial={{ opacity: 0, y: 26, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -26, filter: 'blur(4px)' }}
                transition={SPRING}
                className="font-mono text-lg text-accent sm:text-2xl"
              >
                {profile.roles[mode]}
              </motion.p>
            </AnimatePresence>
          </motion.div>

          <motion.p variants={rise} className="mt-4 max-w-[58ch] text-[17px] leading-[1.75] text-paper/90">
            {profile.intro}
          </motion.p>

          <motion.div variants={rise} className="mt-5 flex flex-wrap items-center gap-3">
            <span className="text-sm text-muted">Voir mon profil :</span>
            <ModeSwitch layoutId="mode-hero" />
          </motion.div>
        </div>

        <motion.div variants={rise} className="order-first w-24 self-start sm:w-36 md:order-none md:w-full">
          <Portrait src={profile.photo} alt={`Photo de ${profile.name}`} />
        </motion.div>
      </div>

      {/* L'essentiel pour un recruteur, lisible sans rien faire. */}
      <motion.dl
        variants={rise}
        className="mt-8 overflow-hidden rounded-lg border border-rule bg-cell/85 shadow-[0_24px_60px_-34px_rgba(0,0,0,0.85)]"
        aria-label="L'essentiel en un coup d'œil"
      >
        {facts.map((f, i) => (
          <div
            key={f.label}
            className={`grid gap-1 px-4 py-3.5 sm:grid-cols-[12rem_minmax(0,1fr)] sm:items-center sm:gap-4 sm:px-5 ${i > 0 ? 'border-t border-rule' : ''}`}
          >
            <dt className="flex items-center gap-2.5 font-mono text-[13px] text-prompt">
              <f.icon size={16} aria-hidden="true" className="shrink-0 text-accent" />
              {f.label}
            </dt>
            <dd className="flex items-center gap-2 pl-[1.6rem] text-[15px] leading-relaxed font-medium text-paper sm:pl-0">
              {f.live && (
                <span aria-hidden="true" className="relative flex size-2.5 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:animate-none" />
                  <span className="relative inline-flex size-2.5 rounded-full bg-accent" />
                </span>
              )}
              {f.value}
            </dd>
          </div>
        ))}
      </motion.dl>

      <motion.div variants={rise} className="mt-6 flex flex-wrap items-center gap-3">
        <CvButton />
        <a href="#contact" className="btn btn-ghost">
          Me contacter
        </a>
        <a href="#projets" className="btn btn-ghost">
          Voir mes projets
        </a>
        {profile.links
          .filter((l) => l.kind !== 'email')
          .map((l) => (
            <a key={l.kind} href={l.url} target="_blank" rel="noopener noreferrer" aria-label={l.label} className="btn-icon">
              <BrandIcon kind={l.kind} size={17} />
            </a>
          ))}
      </motion.div>

      <motion.nav variants={rise} aria-label="Accès direct aux sections" className="mt-10">
        <p className="font-mono text-sm text-prompt"># Accès direct</p>
        <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {QUICK_LINKS.map((l, i) => (
            <li key={l.href} className={i === QUICK_LINKS.length - 1 ? 'col-span-2 sm:col-span-1' : ''}>
              <a
                href={l.href}
                className="group flex h-full min-h-14 flex-col justify-center rounded-md border border-rule bg-cell/60 px-3.5 py-2.5 transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 hover:border-accent/70 hover:bg-cell motion-reduce:hover:translate-y-0"
              >
                <span className="font-mono text-sm text-paper transition-colors group-hover:text-accent">
                  <span aria-hidden="true" className="mr-1.5 text-prompt">
                    ##
                  </span>
                  {l.label}
                </span>
                <span className="mt-0.5 text-xs leading-snug text-muted">{l.hint}</span>
              </a>
            </li>
          ))}
        </ul>
      </motion.nav>
    </motion.div>
  )
}
