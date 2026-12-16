import { useState, type FormEvent } from 'react'
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { api, type User } from './api'
import CursorTrail from './CursorTrail'

function Illustration() {
  return (
    <svg className="illustration" viewBox="0 0 560 202" aria-hidden="true">
      <defs>
        <linearGradient id="curve">
          <stop stopColor="#2a6bb5" />
          <stop offset="1" stopColor="#10afad" />
        </linearGradient>
        <linearGradient id="area" x2="0" y2="1">
          <stop stopColor="#3d99d2" stopOpacity=".27" />
          <stop offset="1" stopColor="#3d99d2" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[44, 94, 144].map((y) => (
        <path key={y} d={`M0 ${y}h560`} stroke="currentColor" opacity=".14" strokeDasharray="4 6" />
      ))}
      <path
        d="M0 130 Q38 144 76 119 T158 76 C202 76 208 114 252 114 S338 45 390 45 S489 114 560 60 V185 H0Z"
        fill="url(#area)"
      />
      <path
        d="M0 130 Q38 144 76 119 T158 76 C202 76 208 114 252 114 S338 45 390 45 S489 114 560 60"
        stroke="url(#curve)"
        strokeWidth="4"
        fill="none"
      />
      <path d="M390 45V151" stroke="#2397b4" strokeDasharray="4 5" />
      <circle cx="390" cy="45" r="18" fill="#2397b4" opacity=".16" />
      {[
        [76, 119],
        [158, 76],
        [252, 114],
        [390, 45],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="6" strokeWidth="3" stroke="#288db8" fill="white" />
      ))}
    </svg>
  )
}

export default function Auth({ onLogin }: { onLogin: (user: User) => void }) {
  const [register, setRegister] = useState(false)
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const body = Object.fromEntries(new FormData(event.currentTarget))
    try {
      if (register) await api('/register', 'POST', body)
      await api('/login', 'POST', body)
      onLogin(await api<User>('/me'))
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="welcome wrap">
      <CursorTrail />
      <section className="intro">
        <div className="eyebrow">Blood glucose tracker</div>
        <h1>
          Your glucose,
          <br />
          <em>in focus.</em>
        </h1>
        <p>Log your readings, see daily patterns and follow your progress month by month.</p>
        <Illustration />
      </section>
      <form className="panel auth" onSubmit={submit}>
        <h2>{register ? 'Create account' : 'Welcome back'}</h2>
        <p>
          {register ? 'Start tracking your glucose with Sweety.' : 'Sign in to your Sweety account.'}
        </p>
        {register && (
          <label>
            Full name
            <span className="input">
              <UserRound />
              <input name="name" placeholder="Your name" required maxLength={80} autoComplete="name" />
            </span>
          </label>
        )}
        <label>
          Email address
          <span className="input">
            <Mail />
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              required
              autoComplete="email"
            />
          </span>
        </label>
        <label>
          Password
          <span className="input">
            <LockKeyhole />
            <input
              name="password"
              type={show ? 'text' : 'password'}
              required
              minLength={8}
              autoComplete={register ? 'new-password' : 'current-password'}
              placeholder={register ? 'At least 8 characters' : 'Enter your password'}
            />
            <button
              type="button"
              aria-label={show ? 'Hide password' : 'Show password'}
              onClick={() => setShow(!show)}
            >
              {show ? <EyeOff /> : <Eye />}
            </button>
          </span>
        </label>
        {register && (
          <label>
            Account type
            <select name="role">
              <option value="patient">Patient · track my glucose</option>
              <option value="doctor">Doctor · view shared reports</option>
            </select>
          </label>
        )}
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={busy}>
          {register ? 'Create account' : 'Sign in'} <ArrowRight />
        </button>
        <div className="switch">
          {register ? 'Already have an account?' : 'New to Sweety?'}{' '}
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setError('')
              setRegister(!register)
            }}
          >
            {register ? 'Sign in' : 'Create account'}
          </button>
        </div>
      </form>
    </main>
  )
}
