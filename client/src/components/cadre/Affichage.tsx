import { useTheme, type Theme } from '../../hooks/useTheme'
import { Icon, type IconName } from '../Icon'
import MenuDeroulant from './MenuDeroulant'

const THEMES: { value: Theme; label: string; icon: IconName }[] = [
  { value: 'clair', label: 'Clair', icon: 'soleil' }, { value: 'sombre', label: 'Sombre', icon: 'lune' }, { value: 'auto', label: 'Comme le système', icon: 'ecran' },
]

export function ChoixTheme() {
  const { theme, setTheme } = useTheme()
  return (
    <div role="group" aria-label="Thème">
      {THEMES.map((t) => (
        <button key={t.value} type="button" className="menu-ligne" aria-pressed={theme === t.value} onClick={() => setTheme(t.value)}>
          <Pastille icon={t.icon} />{t.label}
          {theme === t.value && <Icon name="check" className="mr-1 ml-auto size-5 text-accent" />}
        </button>
      ))}
    </div>
  )
}

export const Pastille = ({ icon }: { icon: IconName }) => <span className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-2"><Icon name={icon} className="size-5" /></span>

/** Pour les visiteurs, qui n'ont pas de menu de compte. */
export function MenuAffichage() {
  const { theme } = useTheme()
  return (
    <MenuDeroulant label="Affichage" classePanneau="top-full right-0 mt-3 w-64" bouton={<Icon name={THEMES.find((t) => t.value === theme)?.icon ?? 'ecran'} className="size-5" />}>
      <ChoixTheme />
    </MenuDeroulant>
  )
}
