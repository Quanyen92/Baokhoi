import { useParams } from 'react-router-dom'
import { useCallback, useEffect, useRef, useState } from 'react'
import Player from './Player'
import { Grid, useAsync, useFavs } from './Grid'
import { getFilm, categoryNames, recommend } from './nguonc'
import { getProgress, saveProgress } from './userData'
import { useAuth } from './Auth'
const mmss = (s = 0) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export default function Watch() {
  const { slug } = useParams(), { user } = useAuth(), { favs, onFav } = useFavs()
  const { data: m, loading, error } = useAsync(() => getFilm(slug), [slug])
  const [sv, setSv] = useState(0), [ep, setEp] = useState(0), [playing, setPlaying] = useState(false)
  const [saved, setSaved] = useState(null), [cinema, setCinema] = useState(false), [count, setCount] = useState(0)
  const startAt = useRef(0), last = useRef({ t: 0, d: 0 })
  useEffect(() => { setPlaying(false); setSaved(null); if (user) getProgress(user.uid, slug).then(setSaved).catch(() => {}) }, [slug, user])
  const rec = useAsync(() => m ? recommend([slug], new Set([slug])) : Promise.resolve([]), [m])

  const servers = m?.episodes || [], items = servers[sv]?.items || [], cur = items[ep]
  const play = (s, e, at = 0) => { setSv(s); setEp(e); startAt.current = at; setCount(0); setPlaying(true) }
  const progress = useCallback((t, d) => {
    last.current = { t, d }
    if (user && m && t > 5 && cur) saveProgress(user.uid, m, { episodeSlug: cur.slug, episodeName: cur.name, serverIdx: sv, epIdx: ep, currentTime: Math.floor(t), duration: Math.floor(d || 0) }).catch(() => {})
  }, [user, m, cur, sv, ep])
  const nextEp = () => ep + 1 < items.length && play(sv, ep + 1)
  const failover = () => { if (sv + 1 < servers.length) play(sv + 1, Math.min(ep, servers[sv + 1].items.length - 1), last.current.t) }

  useEffect(() => { if (count <= 0) return; const t = setTimeout(() => (count === 1 ? nextEp() : setCount(count - 1)), 1000); return () => clearTimeout(t) }, [count])

  if (loading) return <div className="skeleton h-96 rounded-xl" />
  if (error) return <p className="text-red-400">{error}</p>
  const resume = saved && saved.currentTime > 10
  return (<div className={cinema ? 'fixed inset-0 z-50 overflow-auto bg-black p-4' : ''}>
    {playing && cur ? <>
      <Player key={`${sv}-${ep}`} m3u8={cur.m3u8} embed={!cur.m3u8 && cur.embed} startAt={startAt.current} onProgress={progress}
        onEnded={() => ep + 1 < items.length && setCount(5)} onFail={cur.m3u8 ? failover : undefined} />
      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
        <button onClick={() => setCinema(!cinema)} className="rounded bg-zinc-800 px-3 py-1">{cinema ? 'Thoát rạp' : '🎭 Chế độ rạp'}</button>
        <span className="text-zinc-500">Space · ←/→ tua 10s · F toàn màn hình · M tắt tiếng</span>
        {count > 0 && <span className="ml-auto">Tập tiếp sau {count}s <button className="underline" onClick={() => setCount(0)}>Hủy</button></span>}
      </div></> :
      <div className="relative overflow-hidden rounded-xl"><img src={m.poster_url} alt="" className="aspect-video w-full object-cover opacity-50" />
        <div className="absolute inset-0 grid place-items-center"><div className="space-y-2 text-center">
          {resume && <button onClick={() => play(saved.serverIdx || 0, saved.epIdx || 0, saved.currentTime)} className="block rounded-full bg-amber-400 px-6 py-2 font-semibold text-black">▶ Xem tiếp từ phút {mmss(saved.currentTime)} {saved.episodeName && `· ${saved.episodeName}`}</button>}
          <button onClick={() => play(0, 0)} className="rounded-full bg-white/20 px-6 py-2">{resume ? 'Xem từ đầu' : '▶ Xem ngay'}</button></div></div></div>}
    {!cinema && <>
      <div className="mt-4 flex items-start gap-3"><div className="flex-1"><h1 className="text-2xl font-bold">{m.name}</h1><p className="text-zinc-500">{m.original_name}</p></div>
        <button onClick={() => onFav(m)} className="rounded-full bg-zinc-900 px-4 py-1.5">{favs.has(m.slug) ? '♥ Đã thích' : '♡ Yêu thích'}</button></div>
      <p className="mt-1 text-sm text-zinc-400">{[m.quality, m.language, m.time, ...categoryNames(m, 'thể loại')].filter(Boolean).join(' · ')}</p>
      <div className="mt-4 text-sm text-zinc-300" dangerouslySetInnerHTML={{ __html: (m.description || '').replace(/<(?!\/?(p|br|b|i|strong|em)\b)[^>]*>/gi, '') }} />
      {servers.length > 1 && <div className="mt-4 flex gap-2">{servers.map((s, i) => <button key={i} onClick={() => { setSv(i); setEp(Math.min(ep, s.items.length - 1)); }} className={`rounded px-3 py-1 text-sm ${i === sv ? 'bg-amber-400 text-black' : 'bg-zinc-900'}`}>{s.server_name}</button>)}</div>}
      <div className="mt-3 flex flex-wrap gap-2">{items.map((e, i) => <button key={e.slug} onClick={() => play(sv, i)} className={`rounded px-3 py-1 text-sm ${playing && i === ep ? 'bg-amber-400 text-black' : 'bg-zinc-900'}`}>{e.name}</button>)}</div>
      <h2 className="mb-3 mt-8 text-lg font-semibold">Phim tương tự</h2><Grid items={rec.data} loading={rec.loading} /></>}
  </div>)
}
