import { useEffect, useState } from 'react'
import { LogOut, Moon, Sun } from 'lucide-react'
import Auth from './Auth'
import Dashboard from './Dashboard'
import { DoctorView, Sharing } from './Care'
import { api, type User } from './api'
import './App.css'

export default function App() {
  const [user, setUser] = useState<User | null>()
  const [dark, setDark] = useState(localStorage.theme === 'dark')

  useEffect(() => {
    function signOut() { setUser(null) }
    window.addEventListener('signed-out', signOut)
    api<User>('/me').then(setUser).catch(signOut)
    return () => window.removeEventListener('signed-out', signOut)
  }, [])

  useEffect(() => {
    localStorage.theme = dark ? 'dark' : 'light'
    document.documentElement.dataset.theme = localStorage.theme
  }, [dark])

  return <>
    <header>
      <div className="wrap row">
        <div className="brand"><img src="/favicon.svg" alt="" />Sweety</div>
        <div className="tools">
          {user?.role === 'patient' && <Sharing />}
          <button className="icon" aria-label="Toggle theme" onClick={() => setDark(!dark)}>
            {dark ? <Sun /> : <Moon />}
          </button>
          {user && <button className="logout" onClick={async () => {
            await api('/logout', 'POST', {})
            setUser(null)
          }}><LogOut /> Sign out</button>}
        </div>
      </div>
    </header>
    {user === undefined ? <p className="loading">Loading…</p> :
      !user ? <Auth onLogin={setUser} /> :
      user.role === 'doctor' ? <DoctorView user={user} /> : <Dashboard user={user} />}
  </>
}
