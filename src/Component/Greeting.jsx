import { useEffect, useState } from 'react'
import { indiaGreeting } from '../dates'

export default function Greeting({ firstName }) {
  const [period, setPeriod] = useState(indiaGreeting)

  useEffect(() => {
    let timer
    function refresh() {
      clearTimeout(timer)
      setPeriod(indiaGreeting())
      timer = setTimeout(refresh, 60000 - Date.now() % 60000)
    }
    refresh()
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  return <>Good {period}, {firstName}<span className="heading-period">.</span></>
}
