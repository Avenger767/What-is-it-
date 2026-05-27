import React, { useState, useEffect } from 'react'

const STEPS = [
  { icon: '👁️', text: 'Reading the image or document…' },
  { icon: '📅', text: 'Finding key dates and amounts…' },
  { icon: '✅', text: 'Looking for required actions…' },
  { icon: '📋', text: 'Building your checklist…' },
]

export default function LoadingAnalysis() {
  const [activeStep, setActiveStep] = useState(0)

  useEffect(() => {
    const timings = [0, 1400, 2800, 4200]
    const timers = timings.map((delay, i) =>
      setTimeout(() => setActiveStep(i), delay)
    )
    return () => timers.forEach(clearTimeout)
  }, [])

  return (
    <div className="loading-screen">
      <div className="loading-logo">H</div>
      <h2>Analyzing your document</h2>
      <p className="loading-sub">This usually takes 10–20 seconds.</p>
      <div className="loading-steps">
        {STEPS.map((step, i) => {
          const state = i < activeStep ? 'done' : i === activeStep ? 'active' : ''
          return (
            <div key={i} className={`loading-step ${state}`}>
              <div className="step-icon">
                {i < activeStep ? '✓' : step.icon}
              </div>
              <span className="step-text">{step.text}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
