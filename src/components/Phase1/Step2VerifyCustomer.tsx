import { useState } from 'react'
import { useReconnectStore } from '../../store/useReconnectStore'
import { reconnectApi } from '../../api/reconnect'

export function Step2VerifyCustomer() {
  const { customerId, setCustomerId, setVerificationSuccess, verificationSuccess } = useReconnectStore()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleVerify = async () => {
    if (!customerId.trim()) {
      setError('Enter a customer/account ID.')
      return
    }
    setError(null)
    setLoading(true)
    try {
      const { success } = await reconnectApi.verifyCustomer(customerId.trim())
      setVerificationSuccess(success)
    } catch {
      setError('Verification request failed.')
      setVerificationSuccess(false)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="step-card">
      <h3>[2] Verify customer in reconnect list</h3>
      <p>Enter customer or account ID to verify they are on the potential reconnect list.</p>
      <input
        type="text"
        value={customerId}
        onChange={(e) => setCustomerId(e.target.value)}
        placeholder="Customer / Account ID"
        aria-label="Customer ID"
        disabled={loading}
      />
      <button type="button" onClick={handleVerify} className="btn btn-primary" disabled={loading}>
        {loading ? 'Verifying...' : 'Verify customer'}
      </button>
      {error && <p className="error">{error}</p>}
      {!loading && verificationSuccess === true && (
        <p className="result-badge success" style={{ marginTop: 12, marginBottom: 0 }}>Customer verified in reconnect list.</p>
      )}
      {!loading && verificationSuccess === false && (
        <p className="error" style={{ marginTop: 12 }}>Customer not found in reconnect list. Check ID and try again.</p>
      )}
    </div>
  )
}
