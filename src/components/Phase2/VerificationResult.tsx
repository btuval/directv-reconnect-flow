import type { Phase1Step } from '../../types'
import { useReconnectStore } from '../../store/useReconnectStore'

export function VerificationResultView() {
  const { likeForLikeResult, setPhase, setBranch, setPhase1Step } = useReconnectStore()
  const success = likeForLikeResult?.success ?? false

  const goBack = () => {
    setPhase('phase1_entry')
    setPhase1Step(5 as Phase1Step)
  }

  const goHappy = () => {
    setBranch('happy')
    setPhase('phase2a_happy')
  }
  const goUnhappy = () => {
    setBranch('unhappy')
    setPhase('phase2b_unhappy')
  }

  return (
    <div className="step-card verification-result">
      <h3>Like-for-like verification result</h3>
      {success ? (
        <>
          <div className="result-badge success">[6] Verification successful (no differences)</div>
          <p>Proceed to payment and reconnect.</p>
          <button type="button" onClick={goHappy} className="btn btn-primary">
            Continue to payment & reconnect
          </button>
        </>
      ) : (
        <>
          <div className="result-badge failed">[7] Verification failed (differences)</div>
          {likeForLikeResult?.differences && likeForLikeResult.differences.length > 0 && (
            <ul className="differences">
              {likeForLikeResult.differences.map((d, i) => (
                <li key={i}>{d.criterion}: {d.message}</li>
              ))}
            </ul>
          )}
          <p>Get viewership preferences and recommendations, or escalate if equipment is missing.</p>
          <button type="button" onClick={goUnhappy} className="btn btn-primary">
            Continue to preferences & recommendations
          </button>
        </>
      )}
      <div className="nav-actions" style={{ marginTop: '16px' }}>
        <button type="button" onClick={goBack} className="btn btn-secondary">
          Back
        </button>
      </div>
    </div>
  )
}
