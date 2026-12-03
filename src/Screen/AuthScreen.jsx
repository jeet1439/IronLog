import { useState } from 'react'
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup, updateProfile } from 'firebase/auth'
import { Activity, ArrowRight } from 'lucide-react'
import { auth, googleProvider } from '../firebase'

export default function AuthScreen() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault(); setError(''); setBusy(true)
    try {
      if (mode === 'signup') { const result = await createUserWithEmailAndPassword(auth, email, password); if (name) await updateProfile(result.user, { displayName: name }) }
      else await signInWithEmailAndPassword(auth, email, password)
    } catch (err) { setError(err.code === 'auth/email-already-in-use' ? 'An account already exists with this email.' : err.code === 'auth/invalid-credential' ? 'Email or password isn’t right.' : err.code === 'auth/weak-password' ? 'Use a password with at least 6 characters.' : err.message) }
    finally { setBusy(false) }
  }
  const google = async () => { setError(''); setBusy(true); try { await signInWithPopup(auth, googleProvider) } catch (err) { setError(err.code === 'auth/popup-closed-by-user' ? 'Google sign-in was closed before it finished.' : err.message) } finally { setBusy(false) } }
  return <main className="auth-page"><div className="auth-card"><div className="brand"><span className="brand-icon"><Activity size={19} strokeWidth={2.6}/></span><span>IronLog</span></div><div className="auth-copy"><span className="eyebrow">YOUR TRAINING, IN FOCUS</span><h1>{mode === 'login' ? 'Welcome back.' : 'Start showing up.'}</h1><p>A little progress, repeated often.</p></div>
    <button className="google-button" onClick={google} disabled={busy}><span className="google-g">G</span> Continue with Google</button><div className="separator"><span>or with email</span></div>
    <form onSubmit={submit}>{mode === 'signup' && <label>Your name<input value={name} onChange={e=>setName(e.target.value)} placeholder="Alex Morgan" autoComplete="name" required /></label>}<label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required /></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 6 characters" autoComplete={mode==='login'?'current-password':'new-password'} required minLength="6" /></label>{error && <p className="form-error">{error}</p>}<button className="primary-button auth-submit" disabled={busy}>{busy ? 'One moment…' : mode === 'login' ? 'Sign in' : 'Create account'}<ArrowRight size={17}/></button></form>
    <p className="auth-switch">{mode === 'login' ? 'New to IronLog?' : 'Already have an account?'} <button onClick={()=>{setMode(mode==='login'?'signup':'login');setError('')}}>{mode==='login'?'Create an account':'Sign in'}</button></p><p className="auth-foot">Your training history stays private to your account.</p>
  </div><div className="auth-side"><div className="auth-side-photo"/><div className="auth-side-shade"/><div className="side-quote"><div className="quote-mark">“</div><p>Consistency turns the ordinary into something extraordinary.</p><span>ONE SESSION AT A TIME</span></div><span className="side-caption">BUILT FOR THE LONG GAME</span></div></main>
}
