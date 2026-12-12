const BASE = import.meta.env.VITE_NGUONC_API_URL || 'https://phim.nguonc.com/api'
export const FALLBACK_IMG = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450"><rect width="100%" height="100%" fill="#17171d"/><text x="50%" y="50%" fill="#555" font-size="18" text-anchor="middle">No image</text></svg>')
const cache = new Map()

async function get(path, ttl = 5 * 60_000) {
  const hit = cache.get(path)
  if (hit && Date.now() - hit.t < ttl) return hit.d
  for (let attempt = 0; attempt < 2; attempt++) {
    const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 12_000)
    try {
      const r = await fetch(BASE + path, { signal: ctrl.signal })
      if (!r.ok) throw new Error('HTTP ' + r.status)
      const d = await r.json(); cache.set(path, { t: Date.now(), d }); return d
    } catch (e) {
      if (attempt === 1) throw new Error(e.name === 'AbortError' ? 'API phản hồi quá chậm' : 'Không tải được dữ liệu: ' + e.message)
    } finally { clearTimeout(timer) }
  }
}
const norm = (m) => ({ ...m, thumb_url: m.thumb_url || m.poster_url || FALLBACK_IMG, poster_url: m.poster_url || m.thumb_url || FALLBACK_IMG })
const page = (d) => ({ items: (d.items || []).map(norm), totalPages: d.paginate?.total_page || 1 })

export const slugify = (s = '') => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

// path: 'moi' | 'danh-sach/phim-le' | 'the-loai/hanh-dong' | 'quoc-gia/han-quoc' | 'nam-phat-hanh/2024'
export const listFilms = async (path = 'moi', p = 1) =>
  page(await get(`/films/${path === 'moi' ? 'phim-moi-cap-nhat' : path}?page=${p}`))
export const searchFilms = async (kw, p = 1) => page(await get(`/films/search?keyword=${encodeURIComponent(kw)}&page=${p}`, 60_000))
export async function getFilm(slug) {
  const d = await get(`/film/${slug}`, 10 * 60_000)
  if (!d.movie) throw new Error('Không tìm thấy phim')
  return norm(d.movie)
}
// Lấy danh sách tên thể loại/quốc gia/năm từ movie.category (object nhóm)
export const categoryNames = (m, group) =>
  Object.values(m.category || {}).filter(g => g.group?.name?.toLowerCase().includes(group)).flatMap(g => g.list.map(x => x.name))

// Gợi ý: dựa trên thể loại của phim đã xem/yêu thích; chưa đăng nhập -> phim mới
export async function recommend(seedSlugs, exclude = new Set()) {
  try {
    const seeds = await Promise.all(seedSlugs.slice(0, 3).map(getFilm))
    const genres = [...new Set(seeds.flatMap(m => categoryNames(m, 'thể loại')))].slice(0, 3)
    if (!genres.length) return []
    const lists = await Promise.all(genres.map(g => listFilms(`the-loai/${slugify(g)}`).catch(() => ({ items: [] }))))
    const seen = new Set(exclude)
    return lists.flatMap(l => l.items).filter(m => !seen.has(m.slug) && seen.add(m.slug)).slice(0, 18)
  } catch { return [] }
}
