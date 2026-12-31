import { useState, type ChangeEvent } from 'react'
import { api } from '../../api/client'
import { messageErreur } from '../../api/erreurs'
import { useAuth } from '../../auth/AuthContext'
import type { Utilisateur } from '../../types'
import { Icon } from '../Icon'
import { Avatar } from '../ui'

const MAX_OCTETS = 2 * 1024 * 1024

function usePhoto() {
  const { user, setUser } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function envoyer(requete: () => Promise<{ user: Utilisateur }>) {
    setBusy(true)
    setError(null)
    try {
      setUser((await requete()).user)
    } catch (err) {
      setError(messageErreur(err))
    } finally {
      setBusy(false)
    }
  }

  function choisir(e: ChangeEvent<HTMLInputElement>) {
    const photo = e.target.files?.[0]
    e.target.value = ''
    if (!photo) return
    if (photo.size > MAX_OCTETS) return setError('La photo dépasse 2 Mo.')
    const form = new FormData()
    form.append('avatar', photo)
    void envoyer(() => api.post('/utilisateurs/moi/avatar', form))
  }

  const champ = <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={choisir} />
  return { user, busy, error, champ, retirer: () => envoyer(() => api.del('/utilisateurs/moi/avatar')) }
}

/** Appareil photo posé sur l'avatar du profil. */
export function BoutonPhoto() {
  const { user, busy, error, champ } = usePhoto()
  const label = user?.avatar ? 'Changer la photo' : 'Ajouter une photo'
  return (
    <>
      <label title={label} className={`rond absolute right-0 bottom-0 cursor-pointer ring-3 ring-fond focus-within:outline-2 focus-within:outline-accent ${busy ? 'motion-safe:animate-pulse' : ''}`}>
        <Icon name="camera" className="size-5" /><span className="sr-only">{busy ? 'Envoi…' : label}</span>{champ}
      </label>
      {error && <p role="alert" className="erreur absolute top-full left-0 z-10 w-56 rounded-lg bg-fond px-3 py-2 shadow-menu">{error}</p>}
    </>
  )
}

export default function PhotoProfil() {
  const { user, busy, error, champ, retirer } = usePhoto()
  if (!user) return null
  return (
    <section aria-labelledby="titre-photo" className="carte p-4 sm:p-5">
      <h2 id="titre-photo" className="titre-section">Photo</h2>
      <div className="mt-3 flex items-center gap-4">
        <Avatar user={user} taille="lg" />
        <div className="flex flex-wrap gap-2">
          <label className={`btn cursor-pointer focus-within:outline-2 focus-within:outline-accent ${busy ? 'opacity-50' : ''}`}>
            <Icon name="camera" />{busy ? 'Envoi…' : user.avatar ? 'Changer' : 'Ajouter'}{champ}
          </label>
          {user.avatar && <button type="button" className="btn" disabled={busy} onClick={retirer}>Retirer</button>}
        </div>
      </div>
      {error ? <p role="alert" className="erreur">{error}</p> : <p className="hint">JPG, PNG ou WEBP, 2 Mo au maximum.</p>}
    </section>
  )
}
