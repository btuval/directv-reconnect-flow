import { useState } from 'react'
import { useReconnectStore } from '../../store/useReconnectStore'
import { reconnectApi } from '../../api/reconnect'

export function HappyPath() {
  const {
    customerId,
    callIntent,
    previousPackage,
    paymentDetails,
    setPaymentDetails,
    setPhase,
    setOutcome,
  } = useReconnectStore()
  const [step, setStep] = useState<'payment' | 'actions' | 'reconnecting' | 'done'>('payment')
  const [debtProcessed, setDebtProcessed] = useState(false)
  const [paymentUpdated, setPaymentUpdated] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const details = paymentDetails ?? { saveForRecurring: true }

  const handleProcessDebt = async () => {
    setError(null)
    try {
      await reconnectApi.processDebtPayment(customerId, details)
      setDebtProcessed(true)
    } catch {
      setError('Debt payment failed.')
    }
  }

  const handleUpdatePayment = async () => {
    setError(null)
    try {
      await reconnectApi.updatePaymentInfo(customerId, details)
      setPaymentUpdated(true)
    } catch {
      setError('Update payment failed.')
    }
  }

  const handleReconnect = async () => {
    if (!details.cardLast4 || details.cardLast4.length !== 4) {
      setError('Enter a valid card last 4 digits.')
      return
    }
    setStep('reconnecting')
    setError(null)
    try {
      await reconnectApi.updateCallIntent(customerId, callIntent)
      await reconnectApi.applyReceiverServices(customerId)
      if (previousPackage) await reconnectApi.savePackage(customerId, previousPackage)
      await reconnectApi.reconnectCustomer(customerId)
      setStep('done')
      setPhase('outcome')
      setOutcome('customer_reconnected')
    } catch {
      setError('Reconnection failed.')
      setStep('actions')
    }
  }

  if (step === 'done') {
    return (
      <div className="step-card outcome-preview">
        <div className="result-badge success">Customer Reconnected</div>
        <p>You will receive a notification. Outcome: Customer Reconnected.</p>
      </div>
    )
  }

  return (
    <div className="step-card happy-path">
      <h3>Happy path – Payment & reconnect</h3>

      {step === 'payment' && (
        <>
          <h4>[6A] Get payment details from customer</h4>
          <div className="form-row">
            <label>Card last 4</label>
            <input
              type="text"
              maxLength={4}
              placeholder="1234"
              value={details.cardLast4 ?? ''}
              onChange={(e) => setPaymentDetails({ ...details, cardLast4: e.target.value })}
            />
          </div>
          <div className="form-row">
            <label>Billing ZIP</label>
            <input
              type="text"
              placeholder="ZIP"
              value={details.billingZip ?? ''}
              onChange={(e) => setPaymentDetails({ ...details, billingZip: e.target.value })}
            />
          </div>
          <label>
            <input
              type="checkbox"
              checked={details.saveForRecurring ?? true}
              onChange={(e) => setPaymentDetails({ ...details, saveForRecurring: e.target.checked })}
            />
            Save for recurring payments
          </label>
          <button type="button" onClick={() => setStep('actions')} className="btn btn-primary">
            Next: Process debt & update payment
          </button>
        </>
      )}

      {step === 'actions' && (
        <>
          <h4>[6B–6C] Process debt & update payment info</h4>
          <div className="button-row">
            <button type="button" onClick={handleProcessDebt} className="btn btn-secondary" disabled={debtProcessed}>
              {debtProcessed ? 'Debt processed' : 'Process debt payment'}
            </button>
            <button type="button" onClick={handleUpdatePayment} className="btn btn-secondary" disabled={paymentUpdated}>
              {paymentUpdated ? 'Payment updated' : 'Update recurring payment info'}
            </button>
          </div>
          <h4>[6D] Reconnect customer</h4>
          <button type="button" onClick={handleReconnect} className="btn btn-primary btn-large">
            Reconnect Customer
          </button>
          {error && <p className="error">{error}</p>}
        </>
      )}

      {step === 'reconnecting' && (
        <p className="loading-msg">Reconnecting… (Call intent updated, Receiver services applied, Package saved, Reconnect customer)</p>
      )}
    </div>
  )
}
