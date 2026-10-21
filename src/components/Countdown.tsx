import { useEffect, useState } from 'react'

type CountdownProps = {
  target: Date
}

type TimeLeft = {
  days: number
  hours: number
  minutes: number
  seconds: number
}

function getTimeLeft(target: Date): TimeLeft {
  const diff = Math.max(0, target.getTime() - Date.now())
  const totalSeconds = Math.floor(diff / 1000)
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  }
}

function isTargetReached(target: Date): boolean {
  return target.getTime() <= Date.now()
}

export function Countdown({ target }: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState(() => getTimeLeft(target))
  const [isDone, setIsDone] = useState(() => isTargetReached(target))

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(getTimeLeft(target))
      setIsDone(isTargetReached(target))
    }, 1000)
    return () => clearInterval(interval)
  }, [target])

  if (isDone) {
    return <p className="countdown-done">C'est le grand jour ! 🎉</p>
  }

  return (
    <div className="countdown">
      <div className="countdown-unit">
        <span className="countdown-value">{timeLeft.days}</span>
        <span className="countdown-label">jours</span>
      </div>
      <div className="countdown-unit">
        <span className="countdown-value">{timeLeft.hours}</span>
        <span className="countdown-label">heures</span>
      </div>
      <div className="countdown-unit">
        <span className="countdown-value">{timeLeft.minutes}</span>
        <span className="countdown-label">minutes</span>
      </div>
      <div className="countdown-unit">
        <span className="countdown-value">{timeLeft.seconds}</span>
        <span className="countdown-label">secondes</span>
      </div>
    </div>
  )
}
