import { useState } from 'react'
import { useReconnectStore } from '../../store/useReconnectStore'
import { reconnectApi } from '../../api/reconnect'

const CRITERIA = [
  'Previous package availability',
  'Channel line-up',
  'Price alignment',
  'Equipment present',
]

export function Step5LikeForLike() {
  const {
    previousPackage,
    currentPackages,
    equipmentPresent,
    setEquipmentPresent,
    setLikeForLikeResult,
  } = useReconnectStore()
  const [loading, setLoading] = useState(false)

  const handleRun = async () => {
    if (!previousPackage || currentPackages.length === 0) return
    setLoading(true)
    try {
      const result = await reconnectApi.runLikeForLikeVerification(
        previousPackage,
        currentPackages,
        equipmentPresent
      )
      setLikeForLikeResult(result)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="step-card">
      <h3>[4] Like-for-like verification</h3>
      <p>Criteria checked:</p>
      <ul>
        {CRITERIA.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <label>
        <input
          type="checkbox"
          checked={equipmentPresent}
          onChange={(e) => setEquipmentPresent(e.target.checked)}
        />
        Equipment is present
      </label>
      <button type="button" onClick={handleRun} className="btn btn-primary" disabled={loading}>
        {loading ? 'Running verification...' : 'Run like-for-like verification'}
      </button>
    </div>
  )
}
