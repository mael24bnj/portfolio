import { AnimatePresence, motion } from 'framer-motion'
import { Cell } from '@/components/notebook/Cell'
import { useCellRun } from '@/components/notebook/cell-context'
import { SPRING } from '@/components/notebook/motion'
import { NotebookSection } from '@/components/notebook/NotebookSection'
import { useMode } from '@/context/mode'
import { portfolio } from '@/hooks/usePortfolio'

export function Profil() {
  return (
    <NotebookSection id="profil" title="Mon profil">
      <Cell n={2} code={'print(mael.profil_professionnel)\nmael.qualites'}>
        <ProfilOutput />
      </Cell>
    </NotebookSection>
  )
}

function ProfilOutput() {
  const { mode } = useMode()
  const { runId } = useCellRun()
  const { summaries, qualities } = portfolio.profile
  const list = qualities[mode]

  return (
    <div key={runId}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={mode}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={SPRING}
        >
          <div className="prose-notebook max-w-[66ch] text-base leading-[1.8] text-paper/90 sm:text-[17px]">
            {summaries[mode].map((paragraph, i) => (
              <motion.p key={paragraph} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ...SPRING, delay: 0.05 + i * 0.09 }}>
                {paragraph}
              </motion.p>
            ))}
          </div>
          <p className="mt-7 font-mono text-sm leading-7 text-paper">
            <span className="text-prompt">[</span>
            {list.map((q, i) => (
              <motion.span key={q} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 + i * 0.12 }}>
                <span className="tok-str">'{q}'</span>
                {i < list.length - 1 && <span className="text-prompt">, </span>}
              </motion.span>
            ))}
            <span className="text-prompt">]</span>
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
