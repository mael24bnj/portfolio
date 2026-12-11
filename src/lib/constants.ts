/** Sections dans l'ordre de la page : la barre de navigation et le sommaire en dépendent. */
export const NAV_ITEMS = [
  { label: 'Profil', href: '#profil' },
  { label: 'Formation', href: '#formation' },
  { label: 'Compétences', href: '#competences' },
  { label: 'Projets', href: '#projets' },
  { label: 'Démo', href: '#demo' },
  { label: 'Contact', href: '#contact' },
] as const

export const NAV_IDS: readonly string[] = NAV_ITEMS.map((item) => item.href.slice(1))

/** Accès rapide affiché en haut de page pour un recruteur pressé. */
export const QUICK_LINKS = [
  { label: 'Profil', href: '#profil', hint: 'qui je suis' },
  { label: 'Compétences', href: '#competences', hint: 'langages et outils' },
  { label: 'Projets', href: '#projets', hint: 'réalisations et visuels' },
  { label: 'Formation', href: '#formation', hint: 'parcours' },
  { label: 'Contact', href: '#contact', hint: "m'écrire" },
] as const
