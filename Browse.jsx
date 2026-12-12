import { useSearchParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Grid, useAsync } from './Grid'
import { listFilms, searchFilms } from './nguonc'
const TYPES = [['moi', 'Mới cập nhật'], ['danh-sach/phim-le', 'Phim lẻ'], ['danh-sach/phim-bo', 'Phim bộ'], ['danh-sach/tv-shows', 'TV Shows'], ['danh-sach/hoat-hinh', 'Hoạt hình'],
  ['the-loai/hanh-dong', 'Hành động'], ['the-loai/tinh-cam', 'Tình cảm'], ['the-loai/kinh-di', 'Kinh dị'], ['quoc-gia/han-quoc', 'Hàn Quốc'], ['quoc-gia/trung-quoc', 'Trung Quốc'], ['quoc-gia/au-my', 'Âu Mỹ']]
const LANGS = ['', 'Vietsub', 'Thuyết Minh', 'Lồng Tiếng']
const HKEY = 'search:hist'
export default function Browse() {
  const [sp, setSp] = useSearchParams(), q = sp.get('q') || '', type = sp.get('type') || 'moi', page = +(sp.get('page') || 1)
  const [lang, setLang] = useState(''), [hist, setHist] = useState(() => JSON.parse(localStorage.getItem(HKEY) || '[]'))
  const set = (o) => setSp({ ...Object.fromEntries(sp), ...o })
  const { data, loading, error } = useAsync(() => q ? searchFilms(q, page) : listFilms(type, page), [q, type, page])
  useEffect(() => { if (q && data?.items?.length) { const h = [q, ...hist.filter(x => x !== q)].slice(0, 6); setHist(h); localStorage.setItem(HKEY, JSON.stringify(h)) } }, [q, data])
  const items = data?.items?.filter(m => !lang || (m.language || '').toLowerCase().includes(lang.toLowerCase()))
  return (<>
    <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
      {!q && <select value={type} onChange={e => set({ type: e.target.value, page: 1 })} className="rounded bg-zinc-900 px-3 py-1.5">{TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>}
      {LANGS.map(l => <button key={l} onClick={() => setLang(l)} className={`rounded-full px-3 py-1 ${lang === l ? 'bg-amber-400 text-black' : 'bg-zinc-900'}`}>{l || 'Tất cả'}</button>)}
      {!q && hist.length > 0 && <span className="text-zinc-500">Gần đây: {hist.map(h => <button key={h} onClick={() => set({ q: h, page: 1 })} className="mr-2 underline">{h}</button>)}</span>}
    </div>
    {q && <h1 className="mb-3">Kết quả cho “{q}”</h1>}
    <Grid items={items} loading={loading} error={error} />
    <div className="mt-6 flex items-center justify-center gap-4">
      <button disabled={page <= 1} onClick={() => set({ page: page - 1 })} className="rounded bg-zinc-900 px-4 py-1.5 disabled:opacity-40">‹ Trước</button>
      <span className="text-sm text-zinc-400">Trang {page}/{data?.totalPages || 1}</span>
      <button disabled={page >= (data?.totalPages || 1)} onClick={() => set({ page: page + 1 })} className="rounded bg-zinc-900 px-4 py-1.5 disabled:opacity-40">Sau ›</button>
    </div></>)
}
