/** Bloc de code : langage, copie, et une coloration légère (mots-clés, chaînes, commentaires). */
import { useState, type ReactNode } from 'react'

const MOTS = 'const let var function return if else elif for while do switch case break continue new class extends import from export default async await try catch finally throw typeof null undefined true false None True False def lambda with as in is not and or pass raise except public private protected static void int string boolean float package interface implements echo then fi done esac sudo SELECT FROM WHERE JOIN LEFT INNER ON GROUP ORDER BY INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE INDEX ALTER DROP AND OR NOT NULL LIMIT'
const DIESE = /^(bash|sh|shell|powershell|ps1|python|py|yaml|yml|php|conf|ini|dockerfile)$/
const BARRES = /^(js|jsx|ts|tsx|javascript|typescript|java|c|cpp|php|css|json)$/
const SANS = /^(|texte|text|txt|log|console)$/

function colorer(code: string, langage: string): ReactNode {
  if (SANS.test(langage)) return code
  const note = [DIESE.test(langage) && '(?<=^|\\s)#[^\\n]*', BARRES.test(langage) && '(?<!:)//[^\\n]*|/\\*[\\s\\S]*?\\*/', langage === 'sql' && '--[^\\n]*', langage === 'html' && '<!--[\\s\\S]*?-->'].filter(Boolean).join('|') || '(?!)'
  const regle = new RegExp(`(${note})|("(?:[^"\\\\\\n]|\\\\.)*"|'(?:[^'\\\\\\n]|\\\\.)*')|(?<![\\w$./-])(${MOTS.split(' ').join('|')})(?![\\w.*-])`, 'gm')
  const morceaux: ReactNode[] = []
  let fin = 0
  for (const m of code.matchAll(regle)) {
    morceaux.push(code.slice(fin, m.index), <span key={m.index} className={m[1] ? 'code-note' : m[2] ? 'code-texte' : 'code-mot'}>{m[0]}</span>)
    fin = m.index + m[0].length
  }
  return [...morceaux, code.slice(fin)]
}

interface Props { code: string; langage?: string; /** Lignes affichées au maximum, dans le fil. */ lignes?: number; children?: ReactNode }

export default function Code({ code, langage = '', lignes, children }: Props) {
  const [copie, setCopie] = useState(false)
  const toutes = code.split('\n')
  const coupe = lignes !== undefined && toutes.length > lignes
  const visible = coupe ? toutes.slice(0, lignes).join('\n') : code

  async function copier() {
    try {
      await navigator.clipboard.writeText(code)
      setCopie(true)
      setTimeout(() => setCopie(false), 2000)
    } catch { /* presse-papiers refusé par le navigateur : le texte reste sélectionnable */ }
  }

  return (
    <div className="overflow-hidden rounded-md border border-line bg-surface">
      <div className="flex min-h-8 items-center gap-3 border-b border-line px-3 text-note text-muted">
        <span className="font-mono">{langage || 'texte'}</span>
        <span className="ml-auto flex gap-3">{children}<button type="button" className="cible font-medium hover:text-accent" onClick={copier}>{copie ? 'Copié' : 'Copier'}</button></span>
      </div>
      <pre tabIndex={0} aria-label={`Code ${langage}`} className="overflow-x-auto px-3 py-2.5 font-mono text-code leading-[1.6]">{colorer(visible, langage.toLowerCase())}</pre>
      {coupe && <p className="border-t border-line px-3 py-1.5 text-note text-muted">{toutes.length - lignes} lignes de plus</p>}
    </div>
  )
}
