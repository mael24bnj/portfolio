export type ProfileMode = 'dev_ia' | 'data'

/** Domaine d'un projet : « hybride » apparaît dans les deux onglets. */
export type ProjectTag = 'data' | 'dev_ia' | 'hybride'

export type LinkKind = 'github' | 'linkedin' | 'email'

export interface ProfileLink {
  kind: LinkKind
  label: string
  url: string
  display: string
}

export interface Profile {
  name: string
  handle: string
  photo: string
  /** Phrase d'accroche à la 1re personne, lue en premier par un recruteur. */
  intro: string
  search: string
  availability: string
  rhythm: string
  status: string
  location: string
  mobility: string
  /** Un CV par profil : celui du profil affiché est proposé au téléchargement. */
  cv: Record<ProfileMode, { url: string; fileName: string; label: string }>
  roles: Record<ProfileMode, string>
  /** Résumé en plusieurs paragraphes courts. */
  summaries: Record<ProfileMode, string[]>
  qualities: Record<ProfileMode, string[]>
  links: ProfileLink[]
}

export interface EducationEntry {
  years: string
  title: string
  school?: string
  note?: string
  current?: boolean
}

export interface SkillGroup {
  domain: string
  items: string[]
}

export interface ProjectImage {
  src: string
  thumb: string
  alt: string
}

export interface Project {
  id: string
  tag: ProjectTag
  year: string
  featured: boolean
  file: string
  title: string
  context: string
  metric?: { value: string; label: string }
  /** Points clés mis en avant sur la carte et en tête du détail. */
  highlights?: string[]
  points: string[]
  stack: string[]
  links?: { label: string; url: string }[]
  images?: ProjectImage[]
  credit?: string
}

export interface PortfolioData {
  profile: Profile
  education: EducationEntry[]
  skills: Record<ProfileMode, SkillGroup[]>
  projects: Project[]
}
