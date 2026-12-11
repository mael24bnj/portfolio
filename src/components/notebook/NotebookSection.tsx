import type { ReactNode } from 'react'
import { motion } from 'framer-motion'

interface NotebookSectionProps {
  id: string
  title: string
  /** Courte phrase sous le titre, comme le texte d'une cellule Markdown. */
  lead?: string
  children: ReactNode
}

const reveal = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '0px 0px -12% 0px' },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
}

/** Une cellule Markdown (le titre) suivie des cellules de code de la section ; le tout apparaît au défilement. */
export function NotebookSection({ id, title, lead, children }: NotebookSectionProps) {
  const headingId = `${id}-titre`
  return (
    <section id={id} aria-labelledby={headingId} className="mx-auto w-full max-w-5xl px-4 py-14 sm:px-6 md:py-20">
      <motion.div {...reveal} className="mb-8 border-l-2 border-transparent pl-3 sm:pl-5 md:grid md:grid-cols-[5.5rem_minmax(0,1fr)] md:gap-x-4">
        <span aria-hidden="true" />
        <div>
          <h2 id={headingId} className="font-mono text-[1.6rem] leading-tight font-bold tracking-tight text-paper sm:text-3xl">
            <span aria-hidden="true" className="mr-3 text-prompt">
              ##
            </span>
            {title}
          </h2>
          {lead && <p className="mt-3 max-w-[62ch] text-base leading-[1.75] text-muted">{lead}</p>}
        </div>
      </motion.div>
      <motion.div {...reveal} transition={{ ...reveal.transition, delay: 0.08 }} className="space-y-10">
        {children}
      </motion.div>
    </section>
  )
}
