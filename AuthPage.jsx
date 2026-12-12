import { useState } from 'react'
import { useAuth } from './Auth'
export default function AuthPage() {
  const { login, register, toast } = useAuth(), [mode, setMode] = useState('in'), [f, setF] = useState({ email: '', pw: '', name: '' }), [busy, setBusy] = useState(false)
  const submit = async () => { setBusy(true)
    try { mode === 'in' ? await login(f.email, f.pw) : await register(f.email, f.pw, f.name); toast('Xin chào!') } catch (e) { toast(e.message) } finally { setBusy(false) } }
  const inp = 'w-full rounded bg-zinc-900 px-3 py-2 outline-none'
  return (<div className="mx-auto mt-10 max-w-sm space-y-3">
    <h1 className="text-xl font-bold">{mode === 'in' ? 'Đăng nhập' : 'Đăng ký'}</h1>
    {mode === 'up' && <input className={inp} placeholder="Tên hiển thị" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} />}
    <input className={inp} type="email" placeholder="Email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} />
    <input className={inp} type="password" placeholder="Mật khẩu" value={f.pw} onChange={e => setF({ ...f, pw: e.target.value })} onKeyDown={e => e.key === 'Enter' && submit()} />
    <button disabled={busy} onClick={submit} className="w-full rounded bg-amber-400 py-2 font-semibold text-black disabled:opacity-50">{mode === 'in' ? 'Đăng nhập' : 'Tạo tài khoản'}</button>
    <button onClick={() => setMode(mode === 'in' ? 'up' : 'in')} className="text-sm text-zinc-400 underline">{mode === 'in' ? 'Chưa có tài khoản? Đăng ký' : 'Đã có tài khoản? Đăng nhập'}</button></div>)
}
