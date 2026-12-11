import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Download, Menu, X } from 'lucide-react'
import { CvButton, ModeSwitch } from '@/components/ui'
import { portfolio } from '@/hooks/usePortfolio'
import { useCv } from '@/hooks/useCv'
import { useActiveSection } from '@/hooks/useActiveSection'
import { NAV_IDS, NAV_ITEMS } from '@/lib/constants'

/** Barre d'outils du notebook : nom du fichier, sections (la section lue est surlignée), CV, profil affiché. */
export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const active = useActiveSection(NAV_IDS)
  const cv = useCv()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const onResize = () => window.innerWidth >= 1024 && setOpen(false)
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-300 ${
        scrolled || open ? 'border-rule bg-ink/85 shadow-[0_8px_30px_-18px_rgba(0,0,0,0.7)] backdrop-blur-md' : 'border-transparent bg-transparent'
      }`}
    >
      <nav aria-label="Navigation principale" className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-1.5 px-4 sm:gap-3 sm:px-6 md:h-16">
        <a href="#accueil" className="flex min-w-0 items-center gap-1.5 font-mono text-[13px] text-paper sm:gap-2 sm:text-sm" onClick={() => setOpen(false)}>
          <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" />
          <span className="truncate">
            {portfolio.profile.handle}
            <span className="text-prompt">.ipynb</span>
          </span>
        </a>

        <ul className="hidden items-center gap-0.5 lg:flex">
          {NAV_ITEMS.map((item) => {
            const current = active === item.href.slice(1)
            return (
              <li key={item.href}>
                <a
                  href={item.href}
                  aria-current={current ? 'location' : undefined}
                  className={`relative block rounded px-2.5 py-1.5 font-mono text-[13px] transition-colors hover:bg-cell hover:text-paper ${
                    current ? 'text-accent' : 'text-muted'
                  }`}
                >
                  {item.label}
                  {current && (
                    <motion.span
                      layoutId="nav-courant"
                      aria-hidden="true"
                      className="absolute inset-x-2.5 -bottom-px h-0.5 rounded-full bg-accent"
                      transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                    />
                  )}
                </a>
              </li>
            )
          })}
        </ul>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <div className="hidden sm:block">
            <ModeSwitch size="sm" layoutId="mode-nav" />
          </div>
          <a
            href={cv.url}
            download={cv.fileName}
            className="btn btn-ghost min-h-10 px-2.5 py-1.5 text-xs sm:min-h-9 sm:px-3"
            aria-label={`Télécharger mon CV ${cv.label} (PDF)`}
          >
            <Download size={14} aria-hidden="true" />
            CV {cv.label}
          </a>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-md border border-rule bg-cell/70 text-paper transition-colors hover:border-accent hover:text-accent lg:hidden"
            aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={open}
            aria-controls="menu-mobile"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu-mobile"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-t border-rule bg-ink lg:hidden"
          >
            <ul className="mx-auto grid max-w-5xl gap-1 px-4 py-3 sm:grid-cols-2 sm:px-6">
              {NAV_ITEMS.map((item, i) => {
                const current = active === item.href.slice(1)
                return (
                  <motion.li key={item.href} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.03 * i }}>
                    <a
                      href={item.href}
                      aria-current={current ? 'location' : undefined}
                      className={`flex min-h-12 items-center rounded-md px-3 font-mono text-[15px] transition-colors hover:bg-cell ${
                        current ? 'bg-cell text-accent' : 'text-paper'
                      }`}
                      onClick={() => setOpen(false)}
                    >
                      <span aria-hidden="true" className="mr-2.5 text-prompt">
                        ##
                      </span>
                      {item.label}
                    </a>
                  </motion.li>
                )
              })}
            </ul>
            <div className="mx-auto flex max-w-5xl flex-col gap-3 border-t border-rule px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="flex items-center gap-3 sm:hidden">
                <span className="text-sm text-muted">Profil affiché</span>
                <ModeSwitch layoutId="mode-menu" />
              </div>
              <CvButton className="w-full sm:w-auto" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
