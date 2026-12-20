/**
 * Message affiché une seule fois après une redirection :
 *   navigate('/problemes', { state: { flash: 'Problème supprimé' } })   puis, dans la page d'arrivée, useFlash()
 */
import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

export function useFlash() {
  const { pathname, search, state } = useLocation()
  const navigate = useNavigate()
  const recu = (state as { flash?: string } | null)?.flash
  const [flash] = useState(recu ?? null)

  // On vide l'historique pour que le message ne revienne pas au rechargement
  useEffect(() => {
    if (recu) navigate(pathname + search, { replace: true, state: null })
  }, [recu, navigate, pathname, search])

  return flash
}
