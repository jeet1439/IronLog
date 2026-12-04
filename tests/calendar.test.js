import assert from 'node:assert/strict'
import test from 'node:test'
import { currentStreak, preferredWorkout, weekSchedule } from '../src/calendar.js'
import { datePlus, mondayOf } from '../src/dates.js'

const monday = mondayOf(new Date(2026, 11, 4))
const routine = [
  { id: 'a', day: 'THURSDAY', title: 'Edited workout' },
  { id: 'b', day: 'MONDAY', title: 'Second workout' },
]
const sessions = [{ workoutId: 'a', date: '2026-11-30', title: 'Original workout' }]
const completed = (date, workout) => sessions.some(s => s.date === date && s.workoutId === workout.id)

test('a moved workout retains its logged date and title for that week', () => {
  const week = weekSchedule(routine, sessions, monday)
  assert.equal(week[0].workouts[0].title, 'Original workout')
  assert.equal(week[3].workouts.length, 0)
  assert.equal(weekSchedule(routine, sessions, datePlus(monday, 7))[3].workouts[0].id, 'a')
})

test('calendar and Today prefer the unfinished workout, then allow review', () => {
  const day = weekSchedule(routine, sessions, monday)[0]
  assert.equal(preferredWorkout(day, completed).id, 'b')
  assert.equal(preferredWorkout(day, () => true).id, 'a')
})

test('every recorded occurrence of the same workout survives a schedule edit', () => {
  const week = weekSchedule(routine, [...sessions, { ...sessions[0], date: '2026-12-02' }], monday)
  assert.deepEqual(week.filter(day => day.workouts.some(w => w.id === 'a')).map(day => day.key),
    ['2026-11-30', '2026-12-02'])
})

test('streak rolls over at local midnight with unchanged sessions', () => {
  assert.equal(currentStreak(sessions, datePlus(monday, 1)), 1)
  assert.equal(currentStreak(sessions, datePlus(monday, 2)), 0)
})
