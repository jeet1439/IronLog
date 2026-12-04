import { Check, Dumbbell } from 'lucide-react'
import { dateLabel, datePlus, localDate } from '../dates'

export default function ProgressView({today,sessions,streak,monthSessions}) {
  const days = Array.from({length:28}, (_, i) => localDate(datePlus(today, i - 27)))
  const counts = new Map()
  for (const session of sessions) counts.set(session.date, (counts.get(session.date) || 0) + 1)
  const recent=[...sessions].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8);return <div className="progress-view"><div className="progress-highlights"><div className="progress-highlight"><span className="stat-label">CURRENT STREAK</span><strong>{streak} <small>days</small></strong><p>Keep showing up</p></div><div className="progress-highlight"><span className="stat-label">THIS MONTH</span><strong>{monthSessions.length} <small>sessions</small></strong><p>Every one counts</p></div><div className="progress-highlight"><span className="stat-label">ALL TIME</span><strong>{sessions.length} <small>sessions</small></strong><p>Your work, adding up</p></div></div><div className="panel activity-panel"><span className="eyebrow">LAST 4 WEEKS</span><h2>Your activity</h2><p>Completed sessions per day</p><div className="activity-grid">{days.map(date => {
    const count = counts.get(date) || 0
    const label = `${date} · ${count} ${count === 1 ? 'session' : 'sessions'}`
    return <div key={date} role="img" aria-label={label} title={label} className={`activity-cell ${count ? 'activity-done' : ''}`}>{count || ''}</div>
  })}</div></div><div className="panel history-panel"><div className="section-heading"><div><span className="eyebrow">YOUR WORK</span><h2>Recent sessions</h2></div></div>{recent.length?recent.map(s=><div className="history-row" key={s.id}><span className="history-check"><Check size={15}/></span><div><strong>{s.title}</strong><small>{dateLabel(new Date(`${s.date}T12:00:00`),{weekday:'long',month:'short',day:'numeric'})}</small></div><span>{s.exerciseCount} exercises</span></div>):<div className="empty-state"><Dumbbell size={23}/><strong>Your history starts here.</strong><p>Complete a workout and your sessions will show up here.</p></div>}</div></div> }
