import { BrandIcon, CvButton, EmailActions } from '@/components/ui'
import { portfolio } from '@/hooks/usePortfolio'
import { NAV_ITEMS } from '@/lib/constants'

export function Footer() {
  const year = new Date().getFullYear()
  const { name, links, availability } = portfolio.profile
  return (
    <footer className="border-t border-rule bg-ink-deep/60">
      <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <p className="font-mono text-lg font-bold text-paper">Travaillons ensemble</p>
          <p className="mt-2 max-w-[48ch] text-[15px] leading-relaxed text-muted">
            Disponibilité {availability.toLowerCase()} pour une alternance de 2 ans. Le plus simple : m'écrire, je réponds rapidement.
          </p>
          <div className="mt-5">
            <EmailActions variant="inline" />
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <CvButton variant="ghost" />
            {links
              .filter((l) => l.kind !== 'email')
              .map((l) => (
                <a key={l.kind} href={l.url} target="_blank" rel="noopener noreferrer" aria-label={l.label} className="btn-icon">
                  <BrandIcon kind={l.kind} size={17} />
                </a>
              ))}
          </div>
        </div>

        <nav aria-label="Plan du site" className="min-w-0">
          <p className="font-mono text-sm text-prompt"># sommaire</p>
          <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="inline-flex min-h-10 items-center font-mono text-sm text-muted transition-colors hover:text-accent">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-rule">
        <div className="mx-auto flex max-w-5xl flex-col gap-1.5 px-4 py-5 font-mono text-xs text-prompt sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>
            © {year} {name}
          </span>
          <span>Site que j'ai conçu et développé avec React, TypeScript et Framer Motion</span>
        </div>
      </div>
    </footer>
  )
}
