import { Link } from 'react-router-dom'
import { FALLBACK_IMG } from './nguonc'
export const MovieCard = ({ m, fav, onFav }) => (
  <div className="group relative">
    <Link to={`/phim/${m.slug}`}>
      <div className="aspect-[2/3] overflow-hidden rounded-lg bg-zinc-900">
        <img src={m.thumb_url || FALLBACK_IMG} alt={m.name} loading="lazy" onError={e => (e.currentTarget.src = FALLBACK_IMG)}
          className="h-full w-full object-cover transition group-hover:scale-105" />
      </div>
      <p className="mt-2 line-clamp-1 text-sm font-medium">{m.name}</p>
      <p className="text-xs text-zinc-500">{[m.quality, m.language, m.current_episode].filter(Boolean).join(' · ')}</p>
    </Link>
    {onFav && <button onClick={() => onFav(m)} className="absolute right-2 top-2 rounded-full bg-black/60 px-2 py-1 text-sm" aria-label="Yêu thích">{fav ? '♥' : '♡'}</button>}
  </div>)
export const Skeletons = ({ n = 12 }) => (
  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">{Array.from({ length: n }, (_, i) => <div key={i} className="skeleton aspect-[2/3] rounded-lg" />)}</div>)
