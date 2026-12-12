import { collection, doc, deleteDoc, getDoc, getDocs, orderBy, query, limit, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from './firebase'
const col = (uid, name) => collection(db, 'users', uid, name)
const slim = (m) => ({ slug: m.slug, name: m.name, thumb_url: m.thumb_url || '' })

export const toggleFavorite = async (uid, m, on) => {
  const ref = doc(col(uid, 'favorites'), m.slug)
  on ? await setDoc(ref, { ...slim(m), addedAt: serverTimestamp() }) : await deleteDoc(ref)
}
export const getFavorites = async (uid) =>
  (await getDocs(query(col(uid, 'favorites'), orderBy('addedAt', 'desc')))).docs.map(d => d.data())

// history/{slug}: tập đang xem + mốc thời gian để "Xem tiếp"
export const saveProgress = (uid, m, p) =>
  setDoc(doc(col(uid, 'history'), m.slug), { ...slim(m), ...p, updatedAt: serverTimestamp() }, { merge: true })
export const getProgress = async (uid, slug) => {
  const s = await getDoc(doc(col(uid, 'history'), slug)); return s.exists() ? s.data() : null
}
export const getHistory = async (uid, n = 30) =>
  (await getDocs(query(col(uid, 'history'), orderBy('updatedAt', 'desc'), limit(n)))).docs.map(d => d.data())
