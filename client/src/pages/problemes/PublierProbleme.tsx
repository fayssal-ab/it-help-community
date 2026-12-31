import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { publierProbleme } from '../../api/problemes'
import Page, { Bloc } from '../../components/Page'
import ProblemeForm from '../../components/problemes/ProblemeForm'
import { EnTetePage } from '../../components/ui'
import { useTitre } from '../../hooks/useTitre'
import type { TypePublication } from '../../types'
import { TYPES } from '../../utils/problemes'

export default function PublierProbleme() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [type, setType] = useState<TypePublication>(() => TYPES.find((t) => t.value === params.get('type'))?.value ?? 'PROBLEME')
  useTitre('Publier')
  return (
    <Page aside={
      <Bloc titre="Pour obtenir une réponse vite">
        <ul className="space-y-2 text-sm text-ink-2">
          <li>Copiez le message d'erreur en entier, dans un bloc de code.</li>
          <li>Dites ce que vous avez déjà essayé, et ce que cela a donné.</li>
          <li>Joignez une capture ou un journal si le texte ne suffit pas.</li>
          <li>Ajoutez la technologie en tag : les Helpers qui la suivent verront votre question.</li>
        </ul>
      </Bloc>
    }>
      <EnTetePage titre="Publier" />
      <fieldset className="grid gap-2 border-b border-line p-4 sm:grid-cols-2">
        <legend className="sr-only">Nature de la publication</legend>
        {TYPES.map((t) => (
          <label key={t.value} className={`flex cursor-pointer items-start gap-2.5 rounded-md border px-3 py-2.5 ${type === t.value ? 'border-accent-plein bg-accent-fond' : 'border-line hover:border-line-2'}`}>
            <input type="radio" name="type" value={t.value} checked={type === t.value} onChange={() => setType(t.value)} className="mt-1 size-3.5 accent-accent-plein" />
            <span><span className="block text-sm font-medium">{t.label}</span><span className="block text-[13px] text-ink-2">{t.usage}</span></span>
          </label>
        ))}
      </fieldset>
      <ProblemeForm type={type} avecImages action="Publier" onCancel={() => navigate('/')}
        onSubmit={async (saisie, images, pieces) => {
          const { _id } = await publierProbleme(type === 'PROBLEME' ? saisie : { ...saisie, urgent: false }, images, pieces, type)
          navigate(`/problemes/${_id}`, { replace: true, state: { flash: 'Votre publication est en ligne' } })
        }} />
    </Page>
  )
}
