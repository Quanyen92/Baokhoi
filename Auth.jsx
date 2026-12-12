import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth'
import { auth } from './firebase'
const Ctx = createContext(null)
export const useAuth = () => useContext(Ctx)

const ERR = { 'auth/invalid-credential': 'Sai email hoặc mật khẩu', 'auth/email-already-in-use': 'Email đã được đăng ký',
  'auth/weak-password': 'Mật khẩu tối thiểu 6 ký tự', 'auth/invalid-email': 'Email không hợp lệ', 'auth/too-many-requests': 'Thử lại sau ít phút' }

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null), [ready, setReady] = useState(false), [toasts, setToasts] = useState([])
  useEffect(() => onAuthStateChanged(auth, u => { setUser(u); setReady(true) }), [])
  const toast = useCallback((msg) => { const id = Date.now() + Math.random(); setToasts(t => [...t, { id, msg }]); setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000) }, [])
  const wrap = (fn) => async (...a) => { try { return await fn(...a) } catch (e) { throw new Error(ERR[e.code] || e.message) } }
  const value = { user, ready, toast,
    login: wrap((e, p) => signInWithEmailAndPassword(auth, e, p)),
    register: wrap(async (e, p, name) => { const c = await createUserWithEmailAndPassword(auth, e, p); if (name) await updateProfile(c.user, { displayName: name }); setUser({ ...auth.currentUser }) }),
    updateName: async (displayName, photoURL) => { await updateProfile(auth.currentUser, { displayName, photoURL: photoURL || null }); setUser({ ...auth.currentUser }) },
    logout: () => signOut(auth) }
  return <Ctx.Provider value={value}>{children}
    <div className="fixed bottom-4 right-4 z-50 space-y-2">{toasts.map(t => <div key={t.id} className="rounded-lg bg-zinc-800 px-4 py-2 text-sm shadow-lg border border-white/10">{t.msg}</div>)}</div>
  </Ctx.Provider>
}
