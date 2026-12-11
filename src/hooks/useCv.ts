import { portfolio } from '@/hooks/usePortfolio'
import { useMode } from '@/context/mode'

/** Le CV du profil affiché (Dev IA ou Data). */
export function useCv() {
  const { mode } = useMode()
  return portfolio.profile.cv[mode]
}
