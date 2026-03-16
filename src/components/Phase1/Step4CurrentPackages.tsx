import { useState, useEffect } from 'react'
import { useReconnectStore } from '../../store/useReconnectStore'
import { reconnectApi } from '../../api/reconnect'

export function Step4CurrentPackages() {
  const { setCurrentPackages, currentPackages } = useReconnectStore()
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    reconnectApi.getCurrentPackages().then((list) => {
      if (!cancelled) {
        setCurrentPackages(list)
        setLoading(false)
      }
    })
    return () => { cancelled = true }
  }, [setCurrentPackages])

  const handleSave = async () => {
    await reconnectApi.saveCurrentPackages(currentPackages)
    setSaved(true)
  }

  if (loading) return <div className="step-card"><p>Loading current packages...</p></div>

  return (
    <div className="step-card">
      <h3>[5] Current available packages</h3>
      <p>Packages currently available for reconnect.</p>
      <ul className="package-list">
        {currentPackages.map((pkg) => (
          <li key={pkg.id}>
            <strong>{pkg.name}</strong> — ${pkg.price}/mo — {pkg.channels.join(', ')}
          </li>
        ))}
      </ul>
      <button type="button" onClick={handleSave} className="btn btn-secondary" disabled={saved}>
        {saved ? 'Saved' : 'Save current packages'}
      </button>
    </div>
  )
}
