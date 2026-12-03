import { useRef, useState } from 'react'
import { dayToIdx } from '../dates'
import { routine } from '../routine'

const blankExercise = () => ({ name: '', sets: 3, reps: '', image: '' })

export default function WorkoutEditor({ workout, onSave, onClose }) {
  const [draft, setDraft] = useState(() => ({
    day: 'MONDAY', title: '', focus: '', duration: '', image: routine[0].image,
    ...workout,
    exercises: (workout.exercises || [blankExercise()]).map((item, key) => ({ ...item, key })),
  }))
  const nextKey = useRef(draft.exercises.length)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  function update(field, value) {
    setDraft(previous => ({ ...previous, [field]: value }))
  }

  function updateExercise(key, field, value) {
    update('exercises', draft.exercises.map(item => item.key === key ? { ...item, [field]: value } : item))
  }

  async function submit(event) {
    event.preventDefault()
    const exercises = draft.exercises.map(({ name, sets, reps, image }) => ({
      name: name.trim(), sets: Number(sets), reps: reps.trim(), image,
    }))
    if (!draft.title.trim() || !draft.duration.trim() || exercises.some(item => !item.name || !item.reps)) {
      setError('Enter a workout name, duration, and a name and reps for each exercise.')
      return
    }
    setError('')
    setBusy(true)
    try {
      await onSave({ ...draft, title: draft.title.trim(), focus: draft.focus.trim(), duration: draft.duration.trim(), exercises })
      onClose()
    } catch (err) {
      setError(err.code === 'permission-denied'
        ? 'Firestore blocked this save. Check that the workout rules have been deployed.'
        : 'Could not save this workout. Please try again.')
      setBusy(false)
    }
  }

  return (
    <form className="workout-editor panel" onSubmit={submit}>
      <h2>{workout.id ? 'Edit workout' : 'Add workout'}</h2>
      <fieldset disabled={busy}>
        <label>Workout name<input autoFocus required value={draft.title} onChange={e => update('title', e.target.value)} /></label>
        <label>Day<select value={draft.day} onChange={e => update('day', e.target.value)}>
          {Object.keys(dayToIdx).map(day => <option key={day} value={day}>{day[0] + day.slice(1).toLowerCase()}</option>)}
        </select></label>
        <label>Duration<input required placeholder="30 min" value={draft.duration} onChange={e => update('duration', e.target.value)} /></label>
        <label>Focus (optional)<input value={draft.focus} onChange={e => update('focus', e.target.value)} /></label>
        {draft.exercises.map((exercise, index) => (
          <fieldset className="editor-exercise" key={exercise.key}>
            <legend>Exercise {index + 1}</legend>
            <label>Name<input required value={exercise.name} onChange={e => updateExercise(exercise.key, 'name', e.target.value)} /></label>
            <label>Sets<input required type="number" min="1" step="1" value={exercise.sets} onChange={e => updateExercise(exercise.key, 'sets', e.target.value)} /></label>
            <label>Reps or time<input required placeholder="8-12 or 30 sec" value={exercise.reps} onChange={e => updateExercise(exercise.key, 'reps', e.target.value)} /></label>
            <button type="button" className="outline-button" disabled={draft.exercises.length === 1}
              onClick={() => update('exercises', draft.exercises.filter(item => item.key !== exercise.key))}>Remove exercise</button>
          </fieldset>
        ))}
        <div className="editor-actions">
          <button type="button" className="outline-button" disabled={draft.exercises.length >= 20}
            onClick={() => update('exercises', [...draft.exercises, { ...blankExercise(), key: nextKey.current++ }])}>Add exercise</button>
          <button type="button" className="outline-button" onClick={onClose}>Cancel</button>
          <button className="primary-button" type="submit">{busy ? 'Saving...' : 'Save workout'}</button>
        </div>
      </fieldset>
      {error && <p role="alert">{error}</p>}
    </form>
  )
}
