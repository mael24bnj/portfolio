import { Download } from 'lucide-react'
import { useCv } from '@/hooks/useCv'

/** Téléchargement direct de mon CV au format PDF : celui du profil affiché, nommé sur le bouton. */
export function CvButton({ variant = 'primary', className = '' }: { variant?: 'primary' | 'ghost'; className?: string }) {
  const cv = useCv()
  return (
    <a href={cv.url} download={cv.fileName} className={`btn ${variant === 'primary' ? 'btn-primary' : 'btn-ghost'} ${className}`}>
      <Download size={16} aria-hidden="true" />
      Télécharger mon CV {cv.label} (PDF)
    </a>
  )
}
