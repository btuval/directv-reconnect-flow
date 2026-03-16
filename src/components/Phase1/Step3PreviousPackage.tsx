import { useState, useEffect } from 'react'
import { useReconnectStore } from '../../store/useReconnectStore'
import { reconnectApi } from '../../api/reconnect'

export function Step3PreviousPackage() {
  const { customerId, previousPackage, setPreviousPackage } = useReconnectStore()
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!customerId) return
    let cancelled = false
    setLoading(true)
    reconnectApi.getPreviousPackage(customerId).then((pkg) => {
      if (!cancelled) {
        setPreviousPackage(pkg)
        setLoading(false)
      }
    })
    return () => { cancelled = true }
  }, [customerId, setPreviousPackage])

  const handleSave = async () => {
    if (!previousPackage) return
    await reconnectApi.savePreviousPackage(customerId, previousPackage)
    setSaved(true)
  }

  if (loading) return <div className="step-card"><p>Loading previous package...</p></div>
  if (!previousPackage) return <div className="step-card"><p>No previous package found for this customer.</p></div>

  return (
    <div className="step-card">
      <h3>[3] Previous package</h3>
      <p>Package the customer had before disconnect.</p>
      <div className="package-summary">
        <strong>{previousPackage.name}</strong> — ${previousPackage.price}/mo
        <br />
        <small>Channels: {previousPackage.channels.join(', ')}</small>
      </div>
      <button type="button" onClick={handleSave} className="btn btn-secondary" disabled={saved}>
        {saved ? 'Saved' : 'Save previous package'}
      </button>
    </div>
  )
}
