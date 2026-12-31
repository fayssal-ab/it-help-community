import { useId, useState, type ComponentProps, type ReactNode } from 'react'
import { Icon } from './Icon'

/** Champ de mot de passe que l'on peut relire. */
export default function MotDePasse({ label, error, children, ...props }: { label: string; error?: string; children?: ReactNode } & ComponentProps<'input'>) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  return (
    <div className="champ">
      <label htmlFor={id} className="label">{label}</label>
      <div className="relative">
        <input {...props} id={id} type={visible ? 'text' : 'password'} className="input !pr-11" aria-describedby={error ? `${id}-erreur` : undefined} />
        <button type="button" className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-lg text-muted hover:text-ink" aria-label="Afficher le mot de passe" aria-pressed={visible} onClick={() => setVisible(!visible)}>
          <span className="relative"><Icon name="oeil" />{visible && <span className="absolute top-1/2 -left-0.5 h-0.5 w-[22px] -rotate-45 rounded-full bg-current" />}</span>
        </button>
      </div>
      {children}
      {error && <span id={`${id}-erreur`} className="erreur">{error}</span>}
    </div>
  )
}
