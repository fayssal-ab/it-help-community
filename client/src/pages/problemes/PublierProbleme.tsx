import { useEffect } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { publierProbleme } from '../../api/problemes'
import { Icon, type IconName } from '../../components/Icon'
import Page, { Bloc } from '../../components/Page'
import { NATURES } from '../../components/problemes/natures'
import ProblemeForm from '../../components/problemes/ProblemeForm'
import { EnTetePage } from '../../components/ui'
import { useTitre } from '../../hooks/useTitre'
import type { TypePublication } from '../../types'
import { TYPES } from '../../utils/problemes'

const CONSEILS: [IconName, string][] = [
  ['terminal', "Copiez le message d'erreur en entier, dans un bloc de code."],
  ['liste', 'Dites ce que vous avez déjà essayé, et ce que cela a donné.'],
  ['image', 'Joignez une capture ou un journal si le texte ne suffit pas.'],
  ['index', 'Ajoutez la technologie en tag : les Helpers qui la suivent verront votre question.'],
]

export default function PublierProbleme() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  // La nature vit dans l'adresse : les raccourcis du fil y mènent, et le lien se partage
  const type: TypePublication = TYPES.find((t) => t.value === params.get('type'))?.value ?? 'PROBLEME'
  useTitre('Publier')
  const { hash } = useLocation()
  // « Publier avec une photo » mène droit au choix des images
  useEffect(() => { if (hash === '#images') document.getElementById('images')?.scrollIntoView({ block: 'center' }) }, [hash])
  return (
    <Page aside={
      <Bloc titre="Pour obtenir une réponse vite">
        <ul className="space-y-3 text-sm text-ink-2">
          {CONSEILS.map(([icon, texte]) => <li key={icon} className="flex gap-3"><Icon name={icon} className="mt-px size-5 text-accent" />{texte}</li>)}
        </ul>
      </Bloc>
    }>
      <div className="max-md:sr-only"><EnTetePage titre="Publier" /></div>
      <fieldset className="grid grid-cols-4 gap-3 max-md:gap-1 max-md:bg-fond max-md:p-2 max-md:shadow-carte">
        <legend className="sr-only">Nature de la publication</legend>
        {TYPES.map((t) => {
          const choisi = type === t.value
          const { icon, fond } = NATURES[t.value]
          return (
            <label key={t.value} className={`carte group relative flex cursor-pointer flex-col items-center gap-2 px-3 pt-4 pb-3.5 text-center ring-2 max-md:rounded-lg max-md:gap-1 max-md:px-0 max-md:py-2 max-md:shadow-none max-md:ring-inset transition-shadow focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-accent ${choisi ? 'ring-accent-plein' : 'ring-transparent hover:ring-line-2'}`}>
              <input type="radio" name="type" value={t.value} checked={choisi} onChange={() => setParams({ type: t.value }, { replace: true })} className="sr-only" />
              {choisi && <span aria-hidden="true" className="absolute top-2 right-2 max-md:hidden grid size-5 place-items-center rounded-full bg-accent-plein text-white"><Icon name="check" className="size-3 [stroke-width:3.5]" /></span>}
              <span aria-hidden="true" className={`grid size-12 max-md:size-9 max-md:rounded-xl max-md:[&_svg]:size-5 place-items-center rounded-2xl text-fond motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover:-rotate-3 ${fond}`}><Icon name={icon} className="size-7" /></span>
              <span className="text-corps font-semibold max-md:text-meta">{t.label}</span>
            </label>
          )
        })}
      </fieldset>
      <p aria-live="polite" className="px-4 text-sm text-ink-2 md:px-1">{TYPES.find((t) => t.value === type)?.usage}</p>
      <ProblemeForm type={type} avecImages action="Publier" onCancel={() => navigate('/')}
        onSubmit={async (saisie, images, pieces) => {
          const { _id } = await publierProbleme(type === 'PROBLEME' ? saisie : { ...saisie, urgent: false }, images, pieces, type)
          navigate(`/problemes/${_id}`, { replace: true, state: { flash: 'Votre publication est en ligne' } })
        }} />
    </Page>
  )
}
