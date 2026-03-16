import { useReconnectStore } from '../../store/useReconnectStore'
import { reconnectApi } from '../../api/reconnect'

const INTENT_OPTIONS = [
  'Customer called to reconnect',
  'Outbound call to reconnect',
  'Other',
]

export function Step1CallIntent() {
  const { callIntent, setCallIntent } = useReconnectStore()

  const handleSave = async () => {
    await reconnectApi.saveCallIntent(callIntent)
  }

  return (
    <div className="step-card">
      <h3>[1] Call intent</h3>
      <p>Capture why the customer is in this flow.</p>
      <select
        value={callIntent || ''}
        onChange={(e) => setCallIntent(e.target.value)}
        aria-label="Call intent"
      >
        <option value="">Select intent...</option>
        {INTENT_OPTIONS.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
      <button type="button" onClick={handleSave} className="btn btn-secondary">
        Save call intent
      </button>
    </div>
  )
}
