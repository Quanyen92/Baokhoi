import { Routes, Route, Link, useNavigate, Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useAuth } from './Auth'
import Home from './Home'
import Browse from './Browse'
import Watch from './Watch'
import Account from './Account'
import AuthPage from './AuthPage'

function Header() {
  const { user } = useAuth(), nav = useNavigate(), [q, setQ] = useState('')
  useEffect(() => { // debounce 300ms
    if (!q.trim()) return
    const t = setTimeout(() => nav(`/tim-kiem?q=${encodeURIComponent(q.trim())}`), 300); return () => clearTimeout(t) }, [q])
  return (
    <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-white/10 bg-black/80 px-4 py-3 backdrop-blur">
      <Link to="/" className="font-bold text-amber-400">🎬 Quân Đẹp Trai</Link>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm phim…" className="min-w-0 flex-1 rounded-full bg-zinc-900 px-4 py-1.5 text-sm outline-none" />
      <Link to="/tim-kiem" className="hidden text-sm text-zinc-400 sm:block">Danh mục</Link>
      <Link to={user ? '/tai-khoan' : '/dang-nhap'} className="text-sm">{user ? (user.displayName || 'Tài khoản') : 'Đăng nhập'}</Link>
    </header>)
}
export default function App() {
  const { ready, user } = useAuth()
  if (!ready) return <div className="p-8 text-zinc-500">Đang tải…</div>
  return (<><Header /><main className="mx-auto max-w-7xl p-4">
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/tim-kiem" element={<Browse />} />
      <Route path="/phim/:slug" element={<Watch />} />
      <Route path="/dang-nhap" element={user ? <Navigate to="/" /> : <AuthPage />} />
      <Route path="/tai-khoan" element={user ? <Account /> : <Navigate to="/dang-nhap" />} />
    </Routes></main></>)
}
