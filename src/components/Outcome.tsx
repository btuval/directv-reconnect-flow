import { useReconnectStore } from '../store/useReconnectStore'

export function Outcome() {
  const { outcome, reset } = useReconnectStore()

  if (outcome === 'customer_reconnected') {
    return (
      <div className="outcome-screen success">
        <h2>Customer Reconnected</h2>
        <p>Debt resolved and service reconnected. The user will receive a notification.</p>
        <button type="button" onClick={reset} className="btn btn-primary">
          Start new flow
        </button>
      </div>
    )
  }

  if (outcome === 'debt_paid_not_reconnected') {
    return (
      <div className="outcome-screen neutral">
        <h2>Debt paid – Customer is not reconnected</h2>
        <p>Outstanding debt was paid. Customer did not agree to reconnect at this time.</p>
        <button type="button" onClick={reset} className="btn btn-primary">
          Start new flow
        </button>
      </div>
    )
  }

  if (outcome === 'escalated_to_care') {
    return (
      <div className="outcome-screen info">
        <h2>Escalated to Customer Care</h2>
        <p>This case has been escalated (e.g. equipment missing). Customer Care will follow up.</p>
        <button type="button" onClick={reset} className="btn btn-primary">
          Start new flow
        </button>
      </div>
    )
  }

  return null
}
