import { useEffect, useState } from 'react'
import { Timer } from 'lucide-react'

export default function RestTimer() {
  const [deadline, setDeadline] = useState(null)
  const [now, setNow] = useState(Date.now)
  const remaining = Math.max(0, Math.ceil((deadline - now) / 1000))
  const running = remaining > 0

  useEffect(() => {
    if (!running) return
    const tick = () => setNow(Date.now())
    const interval = window.setInterval(tick, 250)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [running])

  function start(seconds) {
    const startTime = Date.now()
    setNow(startTime)
    setDeadline(startTime + seconds * 1000)
  }

  function extend() {
    const currentTime = Date.now()
    setNow(currentTime)
    setDeadline(previous => Math.max(currentTime, previous) + 15000)
  }

  return (
    <section className="rest-timer" aria-label="Rest timer">
      <div className="rest-timer-heading">
        <Timer size={19} aria-hidden="true" />
        <h3>Rest timer</h3>
        {running && (
          <strong role="timer">
            {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}
          </strong>
        )}
      </div>
      <span role="status">{deadline !== null && !running ? 'Rest complete.' : ''}</span>
      <div className="rest-timer-actions">
        {running ? (
          <>
            <button className="outline-button" onClick={extend}>+15 sec</button>
            <button className="outline-button" onClick={() => setDeadline(null)}>Skip rest</button>
          </>
        ) : [60, 90, 120].map(seconds => (
          <button key={seconds} className="outline-button" onClick={() => start(seconds)}
            aria-label={`Start ${seconds}-second rest`}>
            {seconds} sec
          </button>
        ))}
      </div>
    </section>
  )
}
