import { ArrowUpRight } from 'lucide-react'
import { Cell } from '@/components/notebook/Cell'
import { NotebookSection } from '@/components/notebook/NotebookSection'
import { BrandIcon, CvButton, EmailActions } from '@/components/ui'
import { portfolio } from '@/hooks/usePortfolio'

export function Contact() {
  const { links, availability, rhythm } = portfolio.profile

  return (
    <NotebookSection
      id="contact"
      title="Me contacter"
      lead={`Disponibilité : ${availability.toLowerCase()}. Rythme : ${rhythm}. Je réponds rapidement à chaque message.`}
    >
      <Cell n={7} code={'mael.contacter()'}>
        <div className="max-w-2xl">
          <EmailActions />
          <div className="mt-3">
            <CvButton variant="ghost" />
          </div>

          <ul className="mt-8 divide-y divide-rule overflow-hidden rounded-md border border-rule bg-cell/50">
            {links.map((l) => (
              <li key={l.kind}>
                <a
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-14 items-center gap-4 px-4 py-3.5 transition-colors hover:bg-cell"
                >
                  <span className="text-muted transition-colors group-hover:text-accent">
                    <BrandIcon kind={l.kind} size={18} />
                  </span>
                  <span className="hidden w-20 shrink-0 font-mono text-xs text-prompt sm:inline">{l.label}</span>
                  <span className="min-w-0 flex-1 truncate font-mono text-sm text-paper">{l.display}</span>
                  <ArrowUpRight
                    size={16}
                    aria-hidden="true"
                    className="shrink-0 text-prompt transition-[color,transform] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Cell>
    </NotebookSection>
  )
}
