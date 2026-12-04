import { datePlus, dayToIdx, localDate, weekdays } from './dates.js'

export function weekSchedule(routine, sessions, monday) {
  const days = weekdays.map((name, index) => {
    const date = datePlus(monday, index)
    return { name, date, key: localDate(date), workouts: [] }
  })
  const dates = new Map(days.map(day => [day.key, day]))
  const byId = new Map(routine.map(workout => [workout.id, workout]))
  const recorded = new Set()
  for (const session of sessions) {
    const day = dates.get(session.date)
    const workout = byId.get(session.workoutId)
    if (day && workout) {
      day.workouts.push({ ...workout, title: session.title })
      recorded.add(workout.id)
    }
  }
  for (const workout of routine) {
    if (!recorded.has(workout.id)) days[dayToIdx[workout.day]].workouts.push(workout)
  }
  return days
}

export function preferredWorkout(day, isComplete) {
  return day.workouts.find(workout => !isComplete(day.key, workout)) || day.workouts[0]
}

export function currentStreak(sessions, today) {
  const completed = new Set(sessions.map(session => session.date))
  let cursor = new Date(today)
  if (!completed.has(localDate(cursor))) cursor = datePlus(cursor, -1)
  let length = 0
  while (completed.has(localDate(cursor))) {
    length++
    cursor = datePlus(cursor, -1)
  }
  return length
}
