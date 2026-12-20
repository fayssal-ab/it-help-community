import { useNavigate } from 'react-router-dom'
import { publierProbleme } from '../../api/problemes'
import ProblemeForm from '../../components/problemes/ProblemeForm'

export default function PublierProbleme() {
  const navigate = useNavigate()
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header>
        <h1 className="text-[26px] font-extrabold tracking-tight">Publier un problème</h1>
        <p className="text-muted">Plus votre description est précise, plus les réponses seront utiles.</p>
      </header>
      <ProblemeForm avecImages action="Publier le problème" onCancel={() => navigate('/problemes')}
        onSubmit={async (saisie, images) => {
          const { _id } = await publierProbleme(saisie, images)
          navigate(`/problemes/${_id}`, { replace: true, state: { flash: 'Votre problème est publié' } })
        }} />
    </div>
  )
}
