import { useReconnectStore } from './store/useReconnectStore'
import { Stepper } from './components/Stepper'
import { Step1CallIntent } from './components/Phase1/Step1CallIntent'
import { Step2VerifyCustomer } from './components/Phase1/Step2VerifyCustomer'
import { Step3PreviousPackage } from './components/Phase1/Step3PreviousPackage'
import { Step4CurrentPackages } from './components/Phase1/Step4CurrentPackages'
import { Step5LikeForLike } from './components/Phase1/Step5LikeForLike'
import { VerificationResultView } from './components/Phase2/VerificationResult'
import { HappyPath } from './components/Phase2a/HappyPath'
import { UnhappyPath } from './components/Phase2b/UnhappyPath'
import { DebtDiscussion } from './components/Phase3/DebtDiscussion'
import { Outcome } from './components/Outcome'
import type { Phase1Step } from './types'
import './App.css'

function Phase1Content() {
  const { phase1Step, setPhase1Step, setPhase, likeForLikeResult, verificationSuccess } = useReconnectStore()

  const canGoNext =
    (phase1Step === 1) ||
    (phase1Step === 2 && verificationSuccess === true) ||
    (phase1Step === 3) ||
    (phase1Step === 4) ||
    (phase1Step === 5 && likeForLikeResult !== null)

  const handleNext = () => {
    if (phase1Step < 5) {
      setPhase1Step((phase1Step + 1) as Phase1Step)
    } else {
      setPhase('phase2_verification_result')
    }
  }

  const handleBack = () => {
    if (phase1Step > 1) {
      setPhase1Step((phase1Step - 1) as Phase1Step)
    }
  }

  return (
    <>
      {phase1Step === 1 && <Step1CallIntent />}
      {phase1Step === 2 && <Step2VerifyCustomer />}
      {phase1Step === 3 && <Step3PreviousPackage />}
      {phase1Step === 4 && <Step4CurrentPackages />}
      {phase1Step === 5 && <Step5LikeForLike />}
      <div className="nav-actions">
        <button type="button" onClick={handleBack} className="btn btn-secondary" disabled={phase1Step === 1}>
          Back
        </button>
        <button type="button" onClick={handleNext} className="btn btn-primary" disabled={!canGoNext}>
          {phase1Step < 5 ? 'Next' : 'See verification result'}
        </button>
      </div>
    </>
  )
}

export default function App() {
  const { phase } = useReconnectStore()

  return (
    <div className="app">
      <header className="app-header">
        <h1>DirecTV Satellite Customer Reconnect</h1>
        <Stepper />
      </header>
      <main className="app-main">
        {phase === 'phase1_entry' && <Phase1Content />}
        {phase === 'phase2_verification_result' && <VerificationResultView />}
        {phase === 'phase2a_happy' && <HappyPath />}
        {phase === 'phase2b_unhappy' && <UnhappyPath />}
        {phase === 'phase3_debt_discussion' && <DebtDiscussion />}
        {phase === 'outcome' && <Outcome />}
      </main>
    </div>
  )
}
