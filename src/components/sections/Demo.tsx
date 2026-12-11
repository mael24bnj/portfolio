import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, LoaderCircle } from 'lucide-react'
import { Cell } from '@/components/notebook/Cell'
import { useCellRun } from '@/components/notebook/cell-context'
import { SPRING } from '@/components/notebook/motion'
import { NotebookSection } from '@/components/notebook/NotebookSection'
import { useMode } from '@/context/mode'
import { portfolio } from '@/hooks/usePortfolio'
import { matchesTab, TAG_LABELS } from '@/lib/tags'
import type { ProjectTag } from '@/types/portfolio'

export function Demo() {
  const { mode } = useMode()
  return (
    <NotebookSection
      id="demo"
      title="Démo interactive"
      lead={
        mode === 'dev_ia'
          ? "Posez-moi une question : un agent appelle des outils pour lire les données de ce site et vous répond en mon nom. Choisir une question exécute la cellule ; « Exécuter » la relance."
          : 'Explorez les données de mon portfolio comme dans pandas : choisissez un regroupement et un filtre, la cellule se relance.'
      }
    >
      {mode === 'dev_ia' ? <AgentDemo /> : <DataDemo />}
    </NotebookSection>
  )
}

/* ------------------------------------------------------------------ Agent */

interface ToolCall {
  name: string
  args: string
  result: string
}

/** Une réponse est une suite de paragraphes et de listes à puces, jamais un bloc compact. */
type Block = { kind: 'p'; text: string } | { kind: 'ul'; items: string[] }

interface Question {
  id: string
  label: string
  prompt: string
  tools: ToolCall[]
  answer: Block[]
}

const p = (text: string): Block => ({ kind: 'p', text })
const ul = (items: string[]): Block => ({ kind: 'ul', items })

function buildQuestions(): Question[] {
  const { profile, education, projects } = portfolio
  const iaProjects = projects.filter((x) => matchesTab(x, 'dev_ia'))
  const dataProjects = projects.filter((x) => matchesTab(x, 'data'))
  const game = projects.find((x) => x.id === 'orchestration')
  const maps = projects.find((x) => x.id === 'blender')
  const email = profile.links.find((l) => l.kind === 'email')?.display ?? ''
  const withMetric = (x: (typeof projects)[number]) => (x.metric ? `${x.title} (${x.metric.value} ${x.metric.label})` : x.title)

  return [
    {
      id: 'projets-ia',
      label: 'Tes projets en IA ?',
      prompt: 'Quels sont tes projets en IA ?',
      tools: [
        { name: 'lire_profil', args: '', result: `1 profil, ${profile.roles.dev_ia}` },
        { name: 'chercher_projets', args: 'tag="dev_ia"', result: `${iaProjects.length} projets (hybrides compris)` },
      ],
      answer: [
        p(`J'ai ${iaProjects.length} projets côté développement et IA :`),
        ul(iaProjects.map(withMetric)),
        p(
          game
            ? `Le plus complet est « ${game.title} » : je pilote Claude Code avec des skills sur mesure et des serveurs MCP, sur une architecture de ${game.metric?.value ?? ''} ${game.metric?.label ?? 'modules'}.`
            : 'Le détail de chacun est dans la section Projets.',
        ),
      ],
    },
    {
      id: 'jeu',
      label: 'Ton jeu 3D ?',
      prompt: 'Parle-moi de ton jeu 3D.',
      tools: [
        { name: 'lire_projet', args: 'id="orchestration"', result: game ? `${game.highlights?.length ?? 0} points clés` : 'introuvable' },
        { name: 'lire_projet', args: 'id="blender"', result: maps ? `${maps.images?.length ?? 0} visuels de maps` : 'introuvable' },
      ],
      answer: [
        p("Je développe un jeu 3D multijoueur (en cours), de la modélisation des maps jusqu'au code serveur. Mes trois points clés :"),
        ul(game?.highlights ?? []),
        p(
          `Côté maps, je tiens un budget de ${maps?.metric ? `${maps.metric.value} ${maps.metric.label}` : 'triangles serré'} et je vérifie chaque secteur en jeu. Les visuels sont dans la section Projets.`,
        ),
      ],
    },
    {
      id: 'data',
      label: 'Et côté data ?',
      prompt: "Qu'as-tu fait en analyse de données ?",
      tools: [
        { name: 'chercher_projets', args: 'tag="data"', result: `${dataProjects.length} projets (hybrides compris)` },
        { name: 'trier', args: 'par="mise_en_avant"', result: 'ok' },
      ],
      answer: [
        p(`${dataProjects.length} de mes projets touchent à la donnée. Les principaux :`),
        ul(dataProjects.filter((x) => x.featured).map(withMetric)),
        p('Je tiens toute la chaîne : collecte, nettoyage, modélisation SQL, analyse en Python et R, puis tableaux de bord.'),
      ],
    },
    {
      id: 'formation',
      label: 'Ta formation ?',
      prompt: 'Quelle formation suis-tu ?',
      tools: [{ name: 'lire_formation', args: '', result: `${education.length} formations` }],
      answer: [
        p('Mon parcours, du plus récent au plus ancien :'),
        ul(education.map((e) => `${e.title}${e.school ? `, ${e.school}` : ''} (${e.years.replace(/\s/g, '')})${e.note ? ` : ${e.note.charAt(0).toLowerCase()}${e.note.slice(1)}` : ''}`)),
        p("Je suis aujourd'hui en formation chez Studi et je cherche l'entreprise qui m'accueillera en alternance."),
      ],
    },
    {
      id: 'dispo',
      label: 'Quelle est ta disponibilité ?',
      prompt: 'Quelle est ta disponibilité pour une alternance ?',
      tools: [
        { name: 'lire_profil', args: '', result: '1 profil' },
        { name: 'verifier_disponibilite', args: '', result: profile.availability.toLowerCase() },
      ],
      answer: [
        p('Je suis disponible immédiatement.'),
        ul([
          `Je recherche : ${profile.search}`,
          `Rythme : ${profile.rhythm}`,
          `Lieu : ${profile.location}, mobile en ${profile.mobility}`,
          `Contact : ${email}`,
        ]),
        p("Le plus simple : m'écrire depuis la section Contact, ou télécharger mon CV en haut de page."),
      ],
    },
  ]
}

const QUESTIONS = buildQuestions()

function AgentDemo() {
  const questions = QUESTIONS
  const [qid, setQid] = useState(questions[0].id)
  const [signal, setSignal] = useState(0)
  const q = questions.find((x) => x.id === qid) ?? questions[0]
  const code = `reponse = agent.run(\n    "${q.prompt}",\n    outils=[${[...new Set(q.tools.map((t) => t.name))].join(', ')}],\n)\nprint(reponse)`

  return (
    <Cell n={6} code={code} runSignal={signal} runMs={300}>
      <div role="group" aria-label="Question posée à l'agent" className="mb-5 flex flex-wrap gap-2">
        {questions.map((x) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={x.id === qid}
            onClick={() => {
              setQid(x.id)
              setSignal((s) => s + 1)
            }}
            className={`min-h-11 rounded-md border px-3.5 py-2 font-mono text-sm transition-[color,border-color,background-color,transform] duration-200 hover:-translate-y-px sm:min-h-0 sm:py-1.5 ${
              x.id === qid ? 'border-accent bg-accent/10 text-accent' : 'border-rule bg-cell/60 text-muted hover:border-accent/50 hover:text-paper'
            }`}
          >
            {x.label}
          </button>
        ))}
      </div>
      <AgentTrace question={q} />
      <p className="mt-4 text-xs leading-relaxed text-prompt">
        Simulation dans le navigateur : aucun appel réseau, l'agent lit uniquement les données de ce site.
      </p>
    </Cell>
  )
}

function AgentTrace({ question }: { question: Question }) {
  const { finished, runId } = useCellRun()
  return <AgentRun key={`${runId}-${question.id}`} question={question} active={finished} />
}

const TOOL_MS = 480
/** Durée visée pour taper toute la réponse, quelle que soit sa longueur. */
const ANSWER_MS = 3200

/** Nombre de caractères de chaque morceau tapé (paragraphe ou puce), dans l'ordre. */
function pieceLengths(blocks: Block[]): number[] {
  return blocks.flatMap((b) => (b.kind === 'p' ? [b.text.length] : b.items.map((it) => it.length)))
}

interface Piece {
  text: string
  shown: string
  /** Morceau en cours de frappe : le curseur s'y affiche. */
  current: boolean
}
type RevealedBlock = ({ kind: 'p' } & Piece) | { kind: 'ul'; items: Piece[] }

/** Répartit les caractères déjà tapés entre les paragraphes et les puces, dans l'ordre. */
function reveal(blocks: Block[], chars: number, streaming: boolean): RevealedBlock[] {
  let budget = chars
  const take = (text: string): Piece => {
    const shown = text.slice(0, Math.max(0, budget))
    const current = streaming && budget > 0 && budget <= text.length
    budget -= text.length
    return { text, shown, current }
  }
  return blocks.map((b) => (b.kind === 'p' ? { kind: 'p', ...take(b.text) } : { kind: 'ul', items: b.items.map(take) }))
}

function AgentRun({ question, active }: { question: Question; active: boolean }) {
  const [step, setStep] = useState(0) // nombre d'outils terminés
  const [chars, setChars] = useState(0)
  const [durations] = useState(() => question.tools.map(() => 90 + Math.round(Math.random() * 260)))
  const toolsDone = step >= question.tools.length
  const lengths = pieceLengths(question.answer)
  const total = lengths.reduce((a, b) => a + b, 0)

  useEffect(() => {
    if (!active || toolsDone) return
    const id = window.setTimeout(() => setStep((s) => s + 1), TOOL_MS)
    return () => window.clearTimeout(id)
  }, [active, step, toolsDone])

  useEffect(() => {
    if (!active || !toolsDone) return
    const msPerChar = Math.min(16, Math.max(4, ANSWER_MS / Math.max(1, total)))
    const start = performance.now()
    let id = 0
    const tick = () => {
      const n = Math.min(total, Math.floor((performance.now() - start) / msPerChar))
      setChars(n)
      if (n < total) id = window.setTimeout(tick, 30)
    }
    tick()
    return () => window.clearTimeout(id)
  }, [active, toolsDone, total])

  const streaming = toolsDone && chars < total
  const revealed = reveal(question.answer, chars, streaming)
  const caret = <span aria-hidden="true" className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-accent" />

  return (
    <div className="overflow-hidden rounded-md border border-rule bg-ink-deep/70 font-mono text-[13px]">
      <ol className="divide-y divide-rule/60" aria-label="Appels d'outils">
        {question.tools.map((t, i) => {
          const done = i < step
          const running = active && i === step
          if (!done && !running) return null
          return (
            <motion.li
              key={`${t.name}-${i}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={SPRING}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5"
            >
              {done ? (
                <Check size={14} aria-hidden="true" className="text-accent" />
              ) : (
                <LoaderCircle size={14} aria-hidden="true" className="animate-spin text-accent-2" />
              )}
              <span className="break-all text-paper">
                <span className="tok-fn">{t.name}</span>({t.args && <span className="tok-str">{t.args}</span>})
              </span>
              <span className="text-prompt">{done ? `→ ${t.result} · ${durations[i]} ms` : 'appel en cours…'}</span>
            </motion.li>
          )
        })}
      </ol>
      {toolsDone && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="border-t border-rule bg-cell/80 px-4 py-5 font-sans text-[15px] leading-[1.75] text-paper sm:px-5"
        >
          {/* Version lue par les lecteurs d'écran : la réponse complète, annoncée une seule fois. */}
          <div className="sr-only" aria-live="polite">
            {question.answer.map((b, i) => (b.kind === 'p' ? <p key={i}>{b.text}</p> : <ul key={i}>{b.items.map((it) => <li key={it}>{it}</li>)}</ul>))}
          </div>
          <div aria-hidden="true" className="space-y-3.5">
            {revealed.map((b, i) => {
              if (b.kind === 'p') {
                if (!b.shown) return null
                return (
                  <p key={i}>
                    {b.shown}
                    {b.current && caret}
                  </p>
                )
              }
              const items = b.items.filter((x) => x.shown)
              if (!items.length) return null
              return (
                <ul key={i} className="space-y-2">
                  {items.map(({ text, shown, current }) => (
                    <motion.li
                      key={text}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.2 }}
                      className="grid grid-cols-[1.1rem_minmax(0,1fr)] gap-1"
                    >
                      <span className="font-mono text-accent">›</span>
                      <span>
                        {shown}
                        {current && caret}
                      </span>
                    </motion.li>
                  ))}
                </ul>
              )
            })}
          </div>
        </motion.div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ Data */

type GroupBy = 'outils' | 'tag' | 'annee'
type Filter = 'tout' | ProjectTag

const GROUPS: { id: GroupBy; label: string }[] = [
  { id: 'outils', label: 'Outils' },
  { id: 'tag', label: 'Domaine' },
  { id: 'annee', label: 'Année' },
]
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'tout', label: 'Tous' },
  { id: 'data', label: TAG_LABELS.data },
  { id: 'dev_ia', label: TAG_LABELS.dev_ia },
  { id: 'hybride', label: TAG_LABELS.hybride },
]

function DataDemo() {
  const [by, setBy] = useState<GroupBy>('outils')
  const [filter, setFilter] = useState<Filter>('tout')
  const [signal, setSignal] = useState(0)

  const base = filter === 'tout' ? 'projets' : `projets[projets.tag == "${filter}"]`
  const code =
    by === 'outils'
      ? `(${base}\n    .explode("outils")\n    .groupby("outils").size()\n    .nlargest(8))`
      : `${base}.groupby("${by}").size().sort_values(ascending=False)`

  function choose<T>(setter: (v: T) => void, v: T) {
    setter(v)
    setSignal((s) => s + 1)
  }

  return (
    <Cell n={6} code={code} runSignal={signal} runMs={380}>
      <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Segmented label="Regrouper par" options={GROUPS} value={by} onChange={(v) => choose(setBy, v)} />
        <Segmented label="Filtrer" options={FILTERS} value={filter} onChange={(v) => choose(setFilter, v)} />
      </div>
      <DataResult by={by} filter={filter} />
    </Cell>
  )
}

function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { id: T; label: string }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="font-mono text-xs text-prompt">{label}</span>
      <div role="group" aria-label={label} className="inline-flex rounded-md border border-rule bg-cell p-0.5">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={o.id === value}
            onClick={() => onChange(o.id)}
            className={`min-h-10 rounded px-3 py-2 font-mono text-xs transition-colors sm:min-h-0 sm:px-2.5 sm:py-1 ${
              o.id === value ? 'bg-accent text-ink' : 'text-muted hover:text-paper'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

function DataResult({ by, filter }: { by: GroupBy; filter: Filter }) {
  const { finished, runId } = useCellRun()
  const rows = portfolio.projects.filter((p) => filter === 'tout' || p.tag === filter)

  const counts = new Map<string, number>()
  for (const p of rows) {
    const keys = by === 'outils' ? p.stack : by === 'tag' ? [TAG_LABELS[p.tag]] : [p.year]
    for (const k of keys) counts.set(k, (counts.get(k) ?? 0) + 1)
  }
  const series = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'fr')).slice(0, 8)
  const max = Math.max(1, ...series.map(([, n]) => n))

  return (
    <div className="rounded-md border border-rule bg-ink/60 p-4 font-mono text-[13px]">
      <ul key={runId} className="space-y-2">
        {series.map(([k, n], i) => (
          <li key={k} className="grid grid-cols-[minmax(0,9.5rem)_minmax(0,1fr)_2rem] items-center gap-3">
            <span className="truncate text-paper/90" title={k}>
              {k}
            </span>
            <span className="h-4 overflow-hidden rounded-sm bg-cell-raised">
              <motion.span
                className="block h-full rounded-sm bg-accent"
                initial={{ width: 0 }}
                animate={{ width: finished ? `${(n / max) * 100}%` : 0 }}
                transition={{ ...SPRING, delay: finished ? i * 0.05 : 0 }}
              />
            </span>
            <span className="text-right text-accent">{n}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-prompt">
        Name: count, dtype: int64 · {rows.length} projets lus, {counts.size} groupes
        {series.length < counts.size ? ` (les ${series.length} premiers)` : ''}
      </p>
    </div>
  )
}
