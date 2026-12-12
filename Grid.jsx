import { useEffect, useState } from 'react'
import { MovieCard, Skeletons } from './MovieCard'
import { useAuth } from './Auth'
import { getFavorites, toggleFavorite } from './userData'
// Lưới phim + xử lý yêu thích dùng chung
export function useFavs() {
  const { user, toast } = useAuth(); const [favs, setFavs] = useState(new Set())
  useEffect(() => { user ? getFavorites(user.uid).then(f => setFavs(new Set(f.map(x => x.slug)))).catch(() => {}) : setFavs(new Set()) }, [user])
  const onFav = async (m) => {
    if (!user) return toast('Đăng nhập để dùng danh sách yêu thích')
    const on = !favs.has(m.slug); const next = new Set(favs); on ? next.add(m.slug) : next.delete(m.slug); setFavs(next)
    try { await toggleFavorite(user.uid, m, on); toast(on ? 'Đã thêm vào yêu thích' : 'Đã bỏ yêu thích') } catch { setFavs(favs); toast('Lỗi, thử lại') }
  }
  return { favs, onFav }
}
export function Grid({ items, loading, error }) {
  const { favs, onFav } = useFavs()
  if (loading) return <Skeletons />
  if (error) return <p className="text-red-400">{error}</p>
  if (!items?.length) return <p className="text-zinc-500">Không có phim nào.</p>
  return <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">{items.map(m => <MovieCard key={m.slug} m={m} fav={favs.has(m.slug)} onFav={onFav} />)}</div>
}
export function useAsync(fn, deps) {
  const [s, set] = useState({ data: null, loading: true, error: '' })
  useEffect(() => { let ok = true; set(x => ({ ...x, loading: true, error: '' }))
    fn().then(data => ok && set({ data, loading: false, error: '' })).catch(e => ok && set({ data: null, loading: false, error: e.message })); return () => { ok = false } }, deps)
  return s
}
