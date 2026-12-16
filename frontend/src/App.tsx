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
  const [error, setError] = useState('')

  async function signOut() {
    try {
      await api('/logout', 'POST')
      setUser(null)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  useEffect(() => {
    function expired() {
      setUser(null)
    }
    window.addEventListener('signed-out', expired)
    api<User>('/me').then(setUser).catch(expired)
    return () => window.removeEventListener('signed-out', expired)
  }, [])

  useEffect(() => {
    localStorage.theme = dark ? 'dark' : 'light'
    document.documentElement.dataset.theme = localStorage.theme
  }, [dark])

  return (
    <>
      <header>
        <div className="wrap row">
          <div className="brand">
            <img src="/favicon.svg" alt="" />
            Sweety
          </div>
          <div className="tools">
            {user?.role === 'patient' && <Sharing />}
            <button className="icon" aria-label="Toggle theme" onClick={() => setDark(!dark)}>
              {dark ? <Sun /> : <Moon />}
            </button>
            {user && (
              <button className="logout" onClick={signOut}>
                <LogOut /> Sign out
              </button>
            )}
          </div>
        </div>
      </header>
      {user && error && (
        <p className="wrap" role="alert">
          Sign out failed. {error}
        </p>
      )}
      {user === undefined && <p className="loading">Loading…</p>}
      {user === null && (
        <Auth
          onLogin={(account) => {
            setError('')
            setUser(account)
          }}
        />
      )}
      {user?.role === 'patient' && <Dashboard user={user} />}
      {user?.role === 'doctor' && <DoctorView user={user} />}
    </>
  )
}
