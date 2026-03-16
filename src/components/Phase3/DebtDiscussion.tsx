import { useState } from 'react'
import { useReconnectStore } from '../../store/useReconnectStore'
import { reconnectApi } from '../../api/reconnect'

export function DebtDiscussion() {
  const {
    customerId,
    callIntent,
    currentPackages,
    previousPackage,
    recommendationResult,
    debtChoice,
    setDebtChoice,
    selectedPackage,
    setSelectedPackage,
    paymentDetails,
    setPaymentDetails,
    setPhase,
    setOutcome,
  } = useReconnectStore()
  const [step, setStep] = useState<'choice' | 'agrees_flow' | 'not_agrees_flow'>('choice')
  const [agreeStep, setAgreeStep] = useState<'confirm' | 'package' | 'payment' | 'reconnecting' | 'done'>('confirm')
  const [notAgreeStep, setNotAgreeStep] = useState<'confirm' | 'payment' | 'processing' | 'done'>('confirm')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const packagesToShow = recommendationResult?.recommendations?.map((r) => r.package) ?? currentPackages
  const details = paymentDetails ?? { saveForRecurring: false }

  // Agrees path
  const handleSelectPackage = (pkg: (typeof packagesToShow)[0]) => setSelectedPackage(pkg)
  const handleAgreesPaymentAndReconnect = async () => {
    if (!selectedPackage) return
    if (!details.cardLast4 || details.cardLast4.length !== 4) {
      setError('Enter a valid card last 4 digits.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      await reconnectApi.updateCustomerPackage(customerId, selectedPackage)
      await reconnectApi.updatePaymentInfo(customerId, details)
      await reconnectApi.updateCallIntent(customerId, callIntent)
      await reconnectApi.applyReceiverServices(customerId)
      await reconnectApi.reconnectCustomer(customerId)
      setPhase('outcome')
      setOutcome('customer_reconnected')
    } catch {
      setError('Reconnection failed.')
    } finally {
      setLoading(false)
    }
  }

  // Does not agree path
  const handleProcessDebtOnly = async () => {
    if (!details.cardLast4 || details.cardLast4.length !== 4) {
      setError('Enter a valid card last 4 digits.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      await reconnectApi.processDebtPayment(customerId, details)
      setPhase('outcome')
      setOutcome('debt_paid_not_reconnected')
    } catch {
      setError('Debt payment failed.')
    } finally {
      setLoading(false)
    }
  }

  if (step === 'choice' && !debtChoice) {
    return (
      <div className="step-card debt-discussion">
        <h3>Customer debt discussion</h3>
        <p>Did the customer agree to reconnect?</p>
        <div className="button-row">
          <button
            type="button"
            onClick={() => { setDebtChoice('agrees'); setStep('agrees_flow'); }}
            className="btn btn-primary"
          >
            Customer AGREES to reconnect
          </button>
          <button
            type="button"
            onClick={() => { setDebtChoice('does_not_agree'); setStep('not_agrees_flow'); }}
            className="btn btn-secondary"
          >
            Customer DOES NOT AGREE to reconnect
          </button>
        </div>
      </div>
    )
  }

  if (step === 'agrees_flow') {
    if (agreeStep === 'confirm') {
      return (
        <div className="step-card debt-discussion">
          <h3>[6H] Customer agreed to reconnect</h3>
          <button type="button" onClick={() => setAgreeStep('package')} className="btn btn-primary">
            [6I] Reactivate – Select package
          </button>
        </div>
      )
    }
    if (agreeStep === 'package') {
      return (
        <div className="step-card debt-discussion">
          <h3>[6J] Select package</h3>
          <ul className="package-select">
            {(packagesToShow.length ? packagesToShow : [previousPackage].filter(Boolean)).map((pkg) =>
              pkg ? (
                <li key={pkg.id}>
                  <button
                    type="button"
                    className={selectedPackage?.id === pkg.id ? 'selected' : ''}
                    onClick={() => handleSelectPackage(pkg)}
                  >
                    {pkg.name} — ${pkg.price}/mo
                  </button>
                </li>
              ) : null
            )}
          </ul>
          <button
            type="button"
            onClick={() => setAgreeStep('payment')}
            className="btn btn-primary"
            disabled={!selectedPackage}
          >
            Next – Payment details
          </button>
        </div>
      )
    }
    if (agreeStep === 'payment') {
      return (
        <div className="step-card debt-discussion">
          <h3>[6L–6M] Get payment details & enter</h3>
          <div className="form-row">
            <label>Card last 4</label>
            <input
              type="text"
              maxLength={4}
              value={details.cardLast4 ?? ''}
              onChange={(e) => setPaymentDetails({ ...details, cardLast4: e.target.value })}
            />
          </div>
          <div className="form-row">
            <label>Billing ZIP</label>
            <input
              type="text"
              value={details.billingZip ?? ''}
              onChange={(e) => setPaymentDetails({ ...details, billingZip: e.target.value })}
            />
          </div>
          <button
            type="button"
            onClick={() => { setAgreeStep('reconnecting'); handleAgreesPaymentAndReconnect(); }}
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Reconnecting...' : '[6N–6Q] Update payment & reconnect'}
          </button>
          {error && <p className="error">{error}</p>}
        </div>
      )
    }
    if (agreeStep === 'reconnecting' || agreeStep === 'done') {
      return (
        <div className="step-card">
          <p className="loading-msg">Reconnecting customer…</p>
        </div>
      )
    }
  }

  if (step === 'not_agrees_flow') {
    if (notAgreeStep === 'confirm') {
      return (
        <div className="step-card debt-discussion">
          <h3>[6S] Customer does not agree to reconnect</h3>
          <button type="button" onClick={() => setNotAgreeStep('payment')} className="btn btn-primary">
            Get payment for debt only
          </button>
        </div>
      )
    }
    if (notAgreeStep === 'payment') {
      return (
        <div className="step-card debt-discussion">
          <h3>[6T–6U] Payment details for debt only</h3>
          <div className="form-row">
            <label>Card last 4</label>
            <input
              type="text"
              maxLength={4}
              value={details.cardLast4 ?? ''}
              onChange={(e) => setPaymentDetails({ ...details, cardLast4: e.target.value })}
            />
          </div>
          <div className="form-row">
            <label>Billing ZIP</label>
            <input
              type="text"
              value={details.billingZip ?? ''}
              onChange={(e) => setPaymentDetails({ ...details, billingZip: e.target.value })}
            />
          </div>
          <button
            type="button"
            onClick={() => { setNotAgreeStep('processing'); handleProcessDebtOnly(); }}
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Processing...' : '[6V] Process debt payment'}
          </button>
          {error && <p className="error">{error}</p>}
        </div>
      )
    }
    if (notAgreeStep === 'processing' || notAgreeStep === 'done') {
      return (
        <div className="step-card">
          <p className="loading-msg">Processing debt payment…</p>
        </div>
      )
    }
  }

  return null
}
