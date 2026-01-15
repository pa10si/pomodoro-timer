import { useState, useEffect, useRef } from 'react'
import './App.css'

function App() {
  const [mode, setMode] = useState('focus') // focus, shortBreak, longBreak
  const [timeLeft, setTimeLeft] = useState(25 * 60) // seconds
  const [isRunning, setIsRunning] = useState(false)
  const [sessions, setSessions] = useState(0)
  const [totalFocusTime, setTotalFocusTime] = useState(0)
  const intervalRef = useRef(null)

  const durations = {
    focus: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60
  }

  // Load stats from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('pomodoroStats')
    if (saved) {
      const stats = JSON.parse(saved)
      setSessions(stats.sessions || 0)
      setTotalFocusTime(stats.totalFocusTime || 0)
    }
  }, [])

  // Timer logic
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleTimerComplete()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [isRunning, timeLeft])

  const handleTimerComplete = () => {
    setIsRunning(false)
    
    if (mode === 'focus') {
      const newSessions = sessions + 1
      const newTotalTime = totalFocusTime + 25
      setSessions(newSessions)
      setTotalFocusTime(newTotalTime)
      
      localStorage.setItem('pomodoroStats', JSON.stringify({
        sessions: newSessions,
        totalFocusTime: newTotalTime
      }))
      
      // Switch to break
      if (newSessions % 4 === 0) {
        setMode('longBreak')
        setTimeLeft(durations.longBreak)
      } else {
        setMode('shortBreak')
        setTimeLeft(durations.shortBreak)
      }
    }
    
    // Play notification sound
    playSound()
  }

  const playSound = () => {
    const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUKjo8LZkHAU5k9nzxnkpBSh+zPLaizsKGGS56+ueTRANTqXh8bllHgU2jdTwzn0qBSh+zPLaizsKGGS56+ueTRANTqXh8bllHgU2jdTwzn0qBSh+zPLaizsKGGS56+ueTRANTqXh8bllHgU2jdTwzn0qBSh+zPLaizsKGGS56+ueTRANTqXh8bllHgU2jdTwzn0qBSh+zPLaizsKGGS56+ueTRANTqXh8bllHgU2jdTwzn0qBQ==')
    audio.play().catch(() => {})
  }

  const toggleTimer = () => setIsRunning(!isRunning)

  const resetTimer = () => {
    setIsRunning(false)
    setTimeLeft(durations[mode])
  }

  const switchMode = (newMode) => {
    setMode(newMode)
    setTimeLeft(durations[newMode])
    setIsRunning(false)
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const progress = ((durations[mode] - timeLeft) / durations[mode]) * 100

  return (
    <div className="app">
      <div className="container">
        <h1 className="title">Pomodoro Timer</h1>
        
        <div className="mode-selector">
          <button 
            className={`mode-btn ${mode === 'focus' ? 'active' : ''}`}
            onClick={() => switchMode('focus')}
          >
            Focus
          </button>
          <button 
            className={`mode-btn ${mode === 'shortBreak' ? 'active' : ''}`}
            onClick={() => switchMode('shortBreak')}
          >
            Short Break
          </button>
          <button 
            className={`mode-btn ${mode === 'longBreak' ? 'active' : ''}`}
            onClick={() => switchMode('longBreak')}
          >
            Long Break
          </button>
        </div>

        <div className="timer-circle">
          <svg className="progress-ring" viewBox="0 0 200 200">
            <circle
              className="progress-ring-circle-bg"
              cx="100"
              cy="100"
              r="90"
            />
            <circle
              className="progress-ring-circle"
              cx="100"
              cy="100"
              r="90"
              style={{
                strokeDasharray: `${565.48}`,
                strokeDashoffset: `${565.48 - (565.48 * progress) / 100}`
              }}
            />
          </svg>
          <div className="timer-display">
            <div className="time">{formatTime(timeLeft)}</div>
          </div>
        </div>

        <div className="controls">
          <button className="control-btn primary" onClick={toggleTimer}>
            {isRunning ? 'Pause' : 'Start'}
          </button>
          <button className="control-btn" onClick={resetTimer}>
            Reset
          </button>
        </div>

        <div className="stats">
          <div className="stat-item">
            <div className="stat-value">{sessions}</div>
            <div className="stat-label">Sessions Today</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{totalFocusTime}</div>
            <div className="stat-label">Minutes Focused</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App