import { ArrowRight, Sparkles } from 'lucide-react'
import { useState } from 'react'
import WorkoutEditor from '../Component/WorkoutEditor'
import { restDay } from '../routine'
import { localDate } from '../dates'

export default function TrainingView({routine, restDays, planSummary, editable, onSave, onOpen}) {
  const [editing, setEditing] = useState(null)
  if (editing) return <WorkoutEditor workout={editing} onSave={onSave} onClose={() => setEditing(null)} />
  return <div className="training-view"><div className="starter-banner"><Sparkles size={18}/><span><strong>Your routine</strong> · {planSummary}</span><button className="primary-button" disabled={!editable} onClick={()=>setEditing({})}>Add workout</button></div>{routine.map(w=><div className="training-card" key={w.id}><div className="training-image" style={{backgroundImage:`url(${w.image})`}}/><div className="training-content"><span className="eyebrow">{w.day} · {w.duration}</span><h2>{w.title}</h2><p>{w.focus}</p><div className="training-exercises">{w.exercises.map((e,i)=><span key={i}>{String(i+1).padStart(2,'0')} <b>{e.name}</b><small>{e.sets} × {e.reps}</small></span>)}</div><button className="outline-button" onClick={()=>onOpen(w,localDate(new Date()))}>Open workout <ArrowRight size={15}/></button> <button className="outline-button" disabled={!editable} onClick={()=>setEditing(w)}>Edit workout</button></div></div>)}{restDays.map(day=><div className="rest-day-card" key={day}><span className="rest-icon"><Sparkles size={17}/></span><div><span className="eyebrow">{day} · FULL REST DAY</span><strong>{restDay.title}</strong><small>{restDay.focus}</small></div><span className="rest-label">RECOVER</span></div>)}</div> }
