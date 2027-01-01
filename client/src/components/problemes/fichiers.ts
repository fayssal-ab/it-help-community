/** Ce que le serveur accepte (server/src/middleware/upload.js), vérifié avant l'envoi. */
export const MAX = 3
const MAX_OCTETS = 5 * 1024 * 1024
export const FORMATS_IMAGES = ['image/jpeg', 'image/png', 'image/webp']
export const EXTENSIONS_PIECES = ['.txt', '.log', '.md', '.json', '.csv', '.yml', '.yaml', '.conf', '.ini', '.pdf', '.zip']

export interface Tri { fichiers: File[]; refus: string[] }

export function ajouterImages(actuelles: File[], nouvelles: File[]): Tri {
  const refus: string[] = []
  const valides = nouvelles.filter((f) => {
    if (!FORMATS_IMAGES.includes(f.type)) refus.push(`${f.name} : format invalide, utilisez JPG, PNG ou WEBP.`)
    else if (f.size > MAX_OCTETS) refus.push(`${f.name} : l'image dépasse 5 Mo.`)
    else return true
    return false
  })
  const total = [...actuelles, ...valides]
  if (total.length > MAX) refus.push(`${MAX} images maximum : seules les premières ont été gardées.`)
  return { fichiers: total.slice(0, MAX), refus }
}

export function ajouterPieces(actuelles: File[], nouvelles: File[]): Tri {
  const refus: string[] = []
  const valides = nouvelles.filter((f) => {
    if (!EXTENSIONS_PIECES.some((x) => f.name.toLowerCase().endsWith(x))) refus.push(`${f.name} : ce type de fichier n'est pas accepté.`)
    else if (f.size > MAX_OCTETS) refus.push(`${f.name} : le fichier dépasse 5 Mo.`)
    else return true
    return false
  })
  const total = [...actuelles, ...valides]
  if (total.length > MAX) refus.push(`${MAX} fichiers maximum : seuls les premiers ont été gardés.`)
  return { fichiers: total.slice(0, MAX), refus }
}
