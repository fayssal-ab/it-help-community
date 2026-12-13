/** Force du mot de passe (inscription) : 0 à 4. */
export function passwordScore(p: string) {
  let s = 0
  if (p.length >= 8) s++
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++
  if (/\d/.test(p)) s++
  if (/[^a-zA-Z0-9]/.test(p) || p.length >= 12) s++
  return s
}
