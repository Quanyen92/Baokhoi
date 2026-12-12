import { useAuth } from './Auth'
import { Grid, useAsync } from './Grid'
import { listFilms, recommend } from './nguonc'
import { getHistory, getFavorites } from './userData'
import { Link } from 'react-router-dom'

const Row = ({ title, path }) => { const { data, loading, error } = useAsync(() => listFilms(path), [path])
  return <section className="mb-8"><h2 className="mb-3 text-lg font-semibold">{title}</h2><Grid items={data?.items?.slice(0, 12)} loading={loading} error={error} /></section> }

export default function Home() {
  const { user } = useAuth()
  const hist = useAsync(() => user ? getHistory(user.uid, 12) : Promise.resolve([]), [user])
  const recs = useAsync(async () => {
    if (!user) return []
    const [h, f] = await Promise.all([getHistory(user.uid, 5), getFavorites(user.uid)])
    const seeds = [...new Set([...h.map(x => x.slug), ...f.map(x => x.slug)])]
    return recommend(seeds, new Set(seeds))
  }, [user])
  return (<>
    {hist.data?.length > 0 && <section className="mb-8"><h2 className="mb-3 text-lg font-semibold">Tiếp tục xem</h2>
      <div className="flex gap-3 overflow-x-auto pb-2">{hist.data.map(h => (
        <Link key={h.slug} to={`/phim/${h.slug}`} className="w-40 shrink-0">
          <img src={h.thumb_url} alt="" loading="lazy" className="aspect-[2/3] w-full rounded-lg object-cover" />
          <div className="mt-1 h-1 rounded bg-zinc-800"><div className="h-1 rounded bg-amber-400" style={{ width: `${Math.min(100, (h.currentTime / (h.duration || 1)) * 100)}%` }} /></div>
          <p className="line-clamp-1 text-sm">{h.name}</p><p className="text-xs text-zinc-500">{h.episodeName}</p></Link>))}</div></section>}
    {recs.data?.length > 0 && <section className="mb-8"><h2 className="mb-3 text-lg font-semibold">Gợi ý cho bạn</h2><Grid items={recs.data} /></section>}
    <Row title="Phim mới cập nhật" path="moi" />
    <Row title="Phim lẻ" path="danh-sach/phim-le" />
    <Row title="Phim bộ" path="danh-sach/phim-bo" />
  </>)
}
