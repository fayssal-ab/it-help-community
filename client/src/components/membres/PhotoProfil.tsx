import { useState, type ChangeEvent } from 'react'
import { api } from '../../api/client'
import { messageErreur } from '../../api/erreurs'
import { useAuth } from '../../auth/AuthContext'
import type { Utilisateur } from '../../types'

const MAX_OCTETS = 2 * 1024 * 1024

export default function PhotoProfil() {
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

  return (
    <div className="mt-3">
      <div className="flex flex-wrap gap-2">
        <label className={`btn btn-petit cursor-pointer focus-within:outline-2 focus-within:outline-accent ${busy ? 'opacity-50' : ''}`}>
          {busy ? 'Envoi…' : user?.avatar ? 'Changer la photo' : 'Ajouter une photo'}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={choisir} />
        </label>
        {user?.avatar && <button type="button" className="btn btn-petit" disabled={busy} onClick={() => envoyer(() => api.del('/utilisateurs/moi/avatar'))}>Retirer</button>}
      </div>
      {error && <p role="alert" className="erreur">{error}</p>}
    </div>
  )
}
