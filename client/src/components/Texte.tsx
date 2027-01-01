/** Texte rédigé par un membre : paragraphes, `code` et blocs ```langage. Rien d'autre n'est interprété. */
import Code from './Code'

export default function Texte({ children, className = '' }: { children: string; className?: string }) {
  // Avec deux groupes capturants, split() donne : texte, langage, code, texte, langage, code…
  const parties = children.split(/```([\w+-]*)[^\S\n]*\n?([\s\S]*?)```/)
  return (
    <div className={`texte ${className}`}>
      {parties.flatMap((partie, i) => {
        if (i % 3 === 1) return []
        if (i % 3 === 2) return [<Code key={i} code={partie.replace(/\n$/, '')} langage={parties[i - 1]} />]
        return partie.split(/\n{2,}/).filter((p) => p.trim()).map((p, j) => <p key={`${i}-${j}`} className="break-words whitespace-pre-line">{ligne(p.trim())}</p>)
      })}
    </div>
  )
}

const ligne = (texte: string) => texte.split(/`([^`\n]+)`/).map((m, i) => (i % 2 ? <code key={i}>{m}</code> : m))
