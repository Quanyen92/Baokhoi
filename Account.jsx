import { useState } from 'react'
import { useAuth } from './Auth'
import { Grid, useAsync } from './Grid'
import { getFavorites, getHistory } from './userData'
export default function Account() {
  const { user, updateName, logout, toast } = useAuth(), [name, setName] = useState(user.displayName || ''), [photo, setPhoto] = useState(user.photoURL || '')
  const fav = useAsync(() => getFavorites(user.uid), [user.uid]), his = useAsync(() => getHistory(user.uid), [user.uid])
  const save = () => updateName(name, photo).then(() => toast('Đã cập nhật hồ sơ')).catch(e => toast(e.message))
  const inp = 'rounded bg-zinc-900 px-3 py-1.5 text-sm outline-none'
  return (<div>
    <div className="mb-8 flex flex-wrap items-center gap-3">
      {photo && <img src={photo} alt="" className="h-12 w-12 rounded-full object-cover" />}
      <input className={inp} value={name} onChange={e => setName(e.target.value)} placeholder="Tên hiển thị" />
      <input className={inp} value={photo} onChange={e => setPhoto(e.target.value)} placeholder="URL avatar" />
      <button onClick={save} className="rounded bg-amber-400 px-4 py-1.5 text-sm font-semibold text-black">Lưu</button>
      <button onClick={logout} className="ml-auto text-sm text-zinc-400 underline">Đăng xuất</button></div>
    <h2 className="mb-3 text-lg font-semibold">Yêu thích</h2><Grid items={fav.data?.map(x => ({ ...x }))} loading={fav.loading} error={fav.error} />
    <h2 className="mb-3 mt-8 text-lg font-semibold">Lịch sử xem</h2><Grid items={his.data} loading={his.loading} error={his.error} /></div>)
}
