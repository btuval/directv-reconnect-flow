import type { Phase1Step } from '../types'
import { useReconnectStore } from '../store/useReconnectStore'

const PHASE1_LABELS: Record<Phase1Step, string> = {
  1: 'Call intent',
  2: 'Verify customer',
  3: 'Previous package',
  4: 'Current packages',
  5: 'Like-for-like',
}

export function Stepper() {
  const { phase, phase1Step, branch } = useReconnectStore()

  if (phase === 'outcome') return null

  return (
    <nav className="stepper" aria-label="Progress">
      <ol>
        {([1, 2, 3, 4, 5] as Phase1Step[]).map((step) => (
          <li
            key={step}
            className={
              phase === 'phase1_entry' && step === phase1Step
                ? 'active'
                : phase === 'phase1_entry' && step < phase1Step
                  ? 'done'
                  : phase !== 'phase1_entry' && step <= 5
                    ? 'done'
                    : ''
            }
          >
            <span className="step-num">{step}</span>
            <span className="step-label">{PHASE1_LABELS[step]}</span>
          </li>
        ))}
        {phase !== 'phase1_entry' && (
          <li className={phase === 'phase2_verification_result' ? 'active' : 'done'}>
            <span className="step-num">6</span>
            <span className="step-label">
              {branch === 'happy' ? 'Payment & reconnect' : branch === 'unhappy' ? 'Preferences & recommendations' : 'Next'}
            </span>
          </li>
        )}
      </ol>
    </nav>
  )
}
