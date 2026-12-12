import { useEffect, useRef, useState } from 'react'
import Hls from 'hls.js'
const ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }

// props: m3u8, embed, startAt, onProgress(t,dur), onEnded(), onFail()
export default function Player({ m3u8, embed, startAt = 0, onProgress, onEnded, onFail }) {
  const v = useRef(null), box = useRef(null), [err, setErr] = useState('')
  useEffect(() => {
    setErr(''); const el = v.current; if (!m3u8 || !el) return
    let hls, done = false
    const fail = (msg) => { setErr(msg); onFail?.() }
    const ready = () => { if (done) return; done = true; if (startAt > 5) el.currentTime = startAt; el.play().catch(() => {}) }
    el.volume = ls('pl:vol', 1); el.playbackRate = ls('pl:rate', 1)
    if (Hls.isSupported()) {
      hls = new Hls({ enableWorker: true })
      hls.loadSource(m3u8); hls.attachMedia(el)
      hls.on(Hls.Events.MANIFEST_PARSED, ready)
      hls.on(Hls.Events.ERROR, (_, d) => {
        if (!d.fatal) return
        if (d.type === Hls.ErrorTypes.NETWORK_ERROR) { hls.startLoad() ; setTimeout(() => !done && fail('Luồng không khả dụng (lỗi mạng/CORS). Thử server khác.'), 6000) }
        else fail('Không phát được luồng này. Thử server khác.')
      })
    } else if (el.canPlayType('application/vnd.apple.mpegurl')) { // Safari / iOS
      el.src = m3u8; el.addEventListener('loadedmetadata', ready, { once: true })
      el.onerror = () => fail('Không phát được luồng này.')
    } else fail('Trình duyệt không hỗ trợ HLS')
    return () => { hls?.destroy(); el.removeAttribute('src'); el.load() }
  }, [m3u8])

  useEffect(() => {
    const el = v.current; if (!el) return
    let last = 0
    const tick = () => { if (el.currentTime - last > 10 || el.paused) { last = el.currentTime; onProgress?.(el.currentTime, el.duration) } }
    const bye = () => onProgress?.(el.currentTime, el.duration)
    const vol = () => localStorage.setItem('pl:vol', el.volume), rate = () => localStorage.setItem('pl:rate', el.playbackRate)
    el.addEventListener('timeupdate', tick); el.addEventListener('pause', bye); el.addEventListener('volumechange', vol); el.addEventListener('ratechange', rate)
    window.addEventListener('beforeunload', bye)
    return () => { bye(); el.removeEventListener('timeupdate', tick); el.removeEventListener('pause', bye); el.removeEventListener('volumechange', vol); el.removeEventListener('ratechange', rate); window.removeEventListener('beforeunload', bye) }
  }, [m3u8, onProgress])

  useEffect(() => { // phím tắt
    const h = (e) => {
      const el = v.current; if (!el || /INPUT|TEXTAREA/.test(e.target.tagName)) return
      const k = e.key.toLowerCase()
      if (k === ' ') { e.preventDefault(); el.paused ? el.play() : el.pause() }
      else if (k === 'arrowleft') el.currentTime -= 10
      else if (k === 'arrowright') el.currentTime += 10
      else if (k === 'm') el.muted = !el.muted
      else if (k === 'f') document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen()
    }
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h)
  }, [])

  return (
    <div ref={box} className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
      {m3u8 ? <video ref={v} controls playsInline onEnded={onEnded} className="h-full w-full" />
        : embed ? <iframe src={embed} allowFullScreen allow="autoplay; fullscreen" className="h-full w-full" title="player" />
        : <div className="grid h-full place-items-center text-zinc-400">Tập này chưa có luồng phát</div>}
      {err && <div className="absolute inset-0 grid place-items-center bg-black/80 p-6 text-center text-red-300">{err}</div>}
    </div>)
}
