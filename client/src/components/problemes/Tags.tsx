import { Link } from 'react-router-dom'

export default function Tags({ tags }: { tags: string[] }) {
  return tags.map((t, i) => (
    <Link key={`${t}-${i}`} to={`/recherche?tag=${encodeURIComponent(t)}`} className="tag relative z-10 max-w-full truncate hover:border-muted-2">{t}</Link>
  ))
}
