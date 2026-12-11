import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Copy, Mail } from 'lucide-react'
import { portfolio } from '@/hooks/usePortfolio'
import { copyText } from '@/lib/clipboard'

const email = portfolio.profile.links.find((l) => l.kind === 'email')

type CopyState = 'idle' | 'copied' | 'failed'

/**
 * Mon adresse e-mail : le lien ouvre la rédaction d'un message dans Gmail (nouvel onglet,
 * fonctionne sur PC comme sur téléphone, contrairement à « mailto: ») ; le bouton « Copier »
 * met l'adresse dans le presse-papiers et l'annonce par une petite bulle.
 */
export function EmailActions({ variant = 'buttons' }: { variant?: 'buttons' | 'inline' }) {
  const [state, setState] = useState<CopyState>('idle')

  useEffect(() => {
    if (state === 'idle') return
    const id = window.setTimeout(() => setState('idle'), 2400)
    return () => window.clearTimeout(id)
  }, [state])

  if (!email) return null

  async function onCopy() {
    if (!email) return
    setState((await copyText(email.display)) ? 'copied' : 'failed')
  }

  const message = state === 'copied' ? 'Adresse copiée !' : state === 'failed' ? "Copie impossible : sélectionnez l'adresse à la main" : ''

  const copyButton = (
    <span className="relative inline-flex">
      <button
        type="button"
        onClick={onCopy}
        aria-label={`Copier l'adresse ${email.display}`}
        className={variant === 'buttons' ? 'btn btn-ghost' : 'btn btn-ghost min-h-10 px-3 py-1.5 text-xs sm:min-h-9'}
      >
        {state === 'copied' ? <Check size={15} aria-hidden="true" className="text-accent" /> : <Copy size={15} aria-hidden="true" />}
        Copier
      </button>
      <AnimatePresence>
        {state !== 'idle' && (
          <motion.span
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-full left-0 z-20 mb-2 w-max max-w-[calc(100vw-3rem)] rounded-md border px-3 py-1.5 font-mono text-xs leading-snug shadow-lg sm:left-1/2 sm:-translate-x-1/2 ${
              state === 'copied' ? 'border-accent/50 bg-cell-raised text-accent' : 'border-rule bg-cell-raised text-paper'
            }`}
          >
            {message}
          </motion.span>
        )}
      </AnimatePresence>
      <span className="sr-only" aria-live="polite">
        {message}
      </span>
    </span>
  )

  if (variant === 'inline') {
    return (
      <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-2">
        <a
          href={email.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 items-center gap-2 font-mono text-sm break-all text-paper underline decoration-rule underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
        >
          <Mail size={15} aria-hidden="true" className="shrink-0" />
          {email.display}
        </a>
        {copyButton}
      </span>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <a href={email.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
        <Mail size={16} aria-hidden="true" />
        M'écrire sur Gmail
      </a>
      {copyButton}
    </div>
  )
}
