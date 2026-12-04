import { useEffect, useMemo, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { collection, doc, onSnapshot, setDoc, deleteDoc } from 'firebase/firestore'
import { Activity, CalendarDays, X } from 'lucide-react'
import { Navigate, useLocation, useMatch, useNavigate } from 'react-router-dom'
import { auth, db, firebaseReady } from './firebase'
import { routine as defaultRoutine } from './routine'
import { dateLabel, datePlus, dayToIdx, localDate, mondayOf } from './dates'
import Greeting from './Component/Greeting'
import { currentStreak, weekSchedule } from './calendar'
import Sidebar from './Component/Sidebar'
import Topbar from './Component/Topbar'
import AuthScreen from './Screen/AuthScreen'
import OverviewScreen from './Screen/OverviewScreen'
import ProgressView from './Screen/ProgressView'
import TrainingView from './Screen/TrainingView'
import WorkoutDetail from './Screen/WorkoutDetail'

export default function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const detailMatch = useMatch('/workout/:workoutId')
  const [user, setUser] = useState(undefined)
  const [sessions, setSessions] = useState([])
  const [weekOffset, setWeekOffset] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const [authError, setAuthError] = useState(false)
  const activeView = location.pathname === '/training' ? 'My training' : location.pathname === '/progress' ? 'Progress' : 'Overview'

  useEffect(() => {
    if (!firebaseReady) { setAuthError(true); return }
    return onAuthStateChanged(auth, setUser, () => setAuthError(true))
  }, [])
  useEffect(() => {
    if (!user || !db) { setSessions([]); return }
    return onSnapshot(collection(db, 'users', user.uid, 'sessions'), snap => setSessions(snap.docs.map(d => ({ id: d.id, ...d.data() }))), error => {
      const message = error.code === 'permission-denied'
        ? 'Firestore blocked access. Apply firestore.rules to workout-tracker-f7520 in Firebase Console, then reload.'
        : `Could not sync progress (${error.code || 'unknown error'}). Check your connection and Firebase setup.`
      setNotice(message)
    })
  }, [user])
  const [personalPlan, setPersonalPlan] = useState(null)
  const uid = user?.uid
  useEffect(() => {
    if (!uid) { setPersonalPlan(null); return }
    return onSnapshot(collection(db, 'users', uid, 'workouts'), snapshot => {
      setPersonalPlan({ uid, workouts: snapshot.docs.map(item => ({ ...item.data(), id: item.id })) })
    }, () => {
      setPersonalPlan({ uid, workouts: [], failed: true })
      setNotice('Could not load your personal workouts. Check your connection and Firestore rules, then reload.')
    })
  }, [uid])
  const routine = useMemo(() => {
    const byId = new Map(defaultRoutine.map(workout => [workout.id, workout]))
    if (personalPlan?.uid === uid) {
      for (const workout of personalPlan?.workouts || []) byId.set(workout.id, workout)
    }
    return Array.from(byId.values()).sort((a, b) => dayToIdx[a.day] - dayToIdx[b.day])
  }, [personalPlan, uid])
  const restDays = Object.keys(dayToIdx).filter(day => !routine.some(workout => workout.day === day))
  const planSummary = `${routine.length} workouts per week${restDays.length ? ' · Rest on ' + restDays.map(day => day[0] + day.slice(1).toLowerCase()).join(', ') : ''}`
  function saveWorkout(workout) {
    const workouts = collection(db, 'users', uid, 'workouts')
    const reference = workout.id ? doc(workouts, workout.id) : doc(workouts)
    return setDoc(reference, { ...workout, id: reference.id })
  }
  const [todayKey, setTodayKey] = useState(() => localDate())
  useEffect(() => {
    let timer
    function refresh() {
      const now = new Date()
      setTodayKey(localDate(now))
      const tomorrow = datePlus(now, 1)
      tomorrow.setHours(0, 0, 0, 0)
      clearTimeout(timer)
      timer = setTimeout(refresh, tomorrow - now)
    }
    refresh()
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [])
  const today = new Date(todayKey + 'T00:00:00')
  const currentMonday = mondayOf(today)
  const currentWeek = weekSchedule(routine, sessions, currentMonday)
  const weekStart = datePlus(currentMonday, weekOffset * 7)
  const selectedWeek = weekOffset === 0 ? currentWeek : weekSchedule(routine, sessions, weekStart)
  
  const completeSession = (date, workout) => sessions.some(s => s.date === date && s.workoutId === workout.id)
  const weekSessions = sessions.filter(s => s.date >= currentWeek[0].key && s.date <= todayKey)
  const completedDays = weekSessions.length
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)
  const monthSessions = sessions.filter(s => s.date >= localDate(monthStart) && s.date <= todayKey)
  const streak = currentStreak(sessions, today)
  const openWorkout = (workout, date = localDate(today)) => navigate(`/workout/${workout.id}?date=${date}`, { state: { from: `${location.pathname}${location.search}` } })
  const toggleDone = async (workout, date) => {
    if (!db || !user || date > localDate()) return
    const key = `${date}_${workout.id}`; const exists = sessions.find(s => s.id === key)
    setSaving(true)
    try { if (exists) await deleteDoc(doc(db, 'users', user.uid, 'sessions', key)); else await setDoc(doc(db, 'users', user.uid, 'sessions', key), { date, workoutId: workout.id, title: workout.title, completedAt: new Date().toISOString(), exerciseCount: workout.exercises.length }) }
    catch (error) { setNotice(error.code === 'permission-denied' ? 'Firestore blocked this save. Apply firestore.rules to workout-tracker-f7520 in Firebase Console.' : `Your progress could not be saved (${error.code || 'unknown error'}). Please try again.`) }
    finally { setSaving(false) }
  }
  
  const firstName = user?.displayName?.split(' ')[0] || user?.email?.split('@')[0] || 'there'

  if ((user === undefined && !authError) || (uid && personalPlan?.uid !== uid)) return <div className="loading-screen"><span className="brand-icon"><Activity size={19}/></span><span>IronLog</span></div>
  if (!user) return <AuthScreen />
  if (detailMatch) {
    const workout = routine.find(item => item.id === detailMatch.params.workoutId)
    if (!workout) return <Navigate to="/" replace />
    const date = new URLSearchParams(location.search).get('date')
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || localDate(new Date(date + 'T12:00:00')) !== date) {
      const scheduled = currentWeek.find(day => day.workouts.some(item => item.id === workout.id))
      return <Navigate to={`/workout/${workout.id}?date=${scheduled.key}`} state={location.state} replace />
    }
    const recorded = sessions.find(session => session.workoutId === workout.id && session.date === date)
    const displayedWorkout = recorded ? { ...workout, title: recorded.title } : workout
    const returnTo = location.state?.from
    return <WorkoutDetail workout={displayedWorkout} date={date} upcoming={date > todayKey} done={Boolean(recorded)} onBack={()=>returnTo?navigate(-1):navigate('/training',{replace:true})} onToggle={()=>toggleDone(workout, date)} saving={saving} />
  }
  if (!['/', '/training', '/progress'].includes(location.pathname)) return <Navigate to="/" replace />

  return <div className="app-shell"><Sidebar goal={routine.length} menuOpen={menuOpen} onClose={()=>setMenuOpen(false)} completedDays={completedDays} firstName={firstName} user={user} onSignOut={()=>signOut(auth)} />
    <main className="main-content"><Topbar activeView={activeView} firstName={firstName} onMenuToggle={()=>setMenuOpen(!menuOpen)} />
    <div className="page-body"><div className="page-heading"><div><p className="eyebrow">{dateLabel(today,{weekday:'long',month:'long',day:'numeric'}).toUpperCase()}</p><h1>{activeView==='Overview'?<Greeting firstName={firstName} />:activeView}</h1><p className="heading-sub">{activeView==='Overview'?'A new week to get a little stronger.':activeView==='Progress'?'Small wins add up. Here’s your recent consistency.':'Your plan, ready when you are.'}</p></div><button className="outline-button" onClick={()=>navigate(activeView==='Overview'?'/training':'/')}><CalendarDays size={16}/>{activeView==='Overview'?'View schedule':'Back to overview'}</button></div>
      {!firebaseReady && <div className="notice">Firebase configuration is missing. Add your Firebase web app settings to <code>.env</code> to enable sign in and sync.</div>}{notice&&<div className="notice">{notice}<button onClick={()=>setNotice('')}><X size={14}/></button></div>}
      {activeView==='Progress'?<ProgressView today={today} sessions={sessions} streak={streak} monthSessions={monthSessions} />:activeView==='My training'?<TrainingView key={uid} routine={routine} restDays={restDays} planSummary={planSummary} editable={!personalPlan?.failed} onSave={saveWorkout} onOpen={workout => openWorkout(workout, currentWeek.find(day => day.workouts.some(item => item.id === workout.id)).key)} />:
        <OverviewScreen routine={routine} planSummary={planSummary} today={today} currentWeek={currentWeek} days={selectedWeek} weekStart={weekStart} completedDays={completedDays} streak={streak}
          monthSessions={monthSessions} sessions={sessions} weekOffset={weekOffset} setWeekOffset={setWeekOffset}
          completeSession={completeSession} openWorkout={openWorkout} />}
      <footer className="footer"><span>IronLog <i>·</i> YOUR TRAINING, IN FOCUS</span><span>Progress, at your own pace.</span></footer>
    </div></main></div>
}
