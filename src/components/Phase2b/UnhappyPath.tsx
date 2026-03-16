import { useState } from 'react'
import { useReconnectStore } from '../../store/useReconnectStore'
import { reconnectApi } from '../../api/reconnect'

const GUIDING_QUESTIONS: { id: string; question: string }[] = [
  { id: 'q1', question: 'What TV shows do you watch the most?' },
  { id: 'q2', question: 'Are there any must-have channels or teams you need?' },
]

export function UnhappyPath() {
  const {
    customerId,
    setEquipmentMissing,
    setPhase,
    setOutcome,
    viewershipPreferences,
    setViewershipPreferences,
    viewershipData,
    setViewershipData,
    recommendationResult,
    setRecommendationResult,
  } = useReconnectStore()
  const [step, setStep] = useState<'equipment' | 'preferences' | 'recommendations' | 'done'>('equipment')
  const [loadingData, setLoadingData] = useState(false)
  const [loadingRecs, setLoadingRecs] = useState(false)
  const [escalating, setEscalating] = useState(false)

  const updateAnswer = (questionId: string, answer: string) => {
    const existing = viewershipPreferences.find((p) => p.questionId === questionId)
    const rest = viewershipPreferences.filter((p) => p.questionId !== questionId)
    const q = GUIDING_QUESTIONS.find((x) => x.id === questionId)
    if (existing) {
      setViewershipPreferences([...rest, { ...existing, answer }])
    } else if (q) {
      setViewershipPreferences([...viewershipPreferences, { questionId, question: q.question, answer }])
    }
  }

  const getAnswer = (questionId: string) =>
    viewershipPreferences.find((p) => p.questionId === questionId)?.answer ?? ''

  const handleEscalate = async () => {
    setEscalating(true)
    try {
      await reconnectApi.escalateToCustomerCare('Equipment is missing')
      setPhase('outcome')
      setOutcome('escalated_to_care')
    } finally {
      setEscalating(false)
    }
  }

  const handleGetViewershipData = async () => {
    setLoadingData(true)
    try {
      const data = await reconnectApi.getViewershipData(customerId)
      setViewershipData(data ?? null)
    } finally {
      setLoadingData(false)
    }
  }

  const handleGetRecommendations = async () => {
    setLoadingRecs(true)
    try {
      const result = await reconnectApi.getPackageRecommendations(viewershipData, viewershipPreferences)
      setRecommendationResult(result)
      setStep('recommendations')
    } finally {
      setLoadingRecs(false)
    }
  }

  const goToDebtDiscussion = () => setPhase('phase3_debt_discussion')

  if (step === 'equipment') {
    return (
      <div className="step-card unhappy-path">
        <h3>Verification failed – Next steps</h3>
        <p>Is equipment missing? If so, escalate. Otherwise, gather viewership preferences.</p>
        <div className="button-row">
          <button type="button" onClick={handleEscalate} className="btn btn-secondary" disabled={escalating}>
            {escalating ? 'Escalating...' : '[8] Escalate to Customer Care'}
          </button>
          <button
            type="button"
            onClick={() => { setEquipmentMissing(false); setStep('preferences'); }}
            className="btn btn-primary"
          >
            No – Get viewership preferences
          </button>
        </div>
      </div>
    )
  }

  if (step === 'preferences') {
    return (
      <div className="step-card unhappy-path">
        <h3>Getting customer&apos;s viewership preferences</h3>
        <h4>[7A] Guiding questions</h4>
        {GUIDING_QUESTIONS.map((q) => (
          <div key={q.id} className="form-row">
            <label>{q.question}</label>
            <input
              type="text"
              value={getAnswer(q.id)}
              onChange={(e) => updateAnswer(q.id, e.target.value)}
              placeholder="Answer"
            />
          </div>
        ))}
        <button type="button" onClick={handleGetViewershipData} className="btn btn-secondary" disabled={loadingData}>
          {loadingData ? 'Loading...' : '[6C] Get viewership data (if available)'}
        </button>
        {viewershipData && (
          <pre className="viewership-data">{JSON.stringify(viewershipData, null, 2)}</pre>
        )}
        <button type="button" onClick={handleGetRecommendations} className="btn btn-primary" disabled={loadingRecs}>
          {loadingRecs ? 'AI analyzing...' : '[6D–6E] Get AI package recommendations'}
        </button>
      </div>
    )
  }

  if (step === 'recommendations' && recommendationResult) {
    return (
      <div className="step-card unhappy-path">
        <h3>[6F/6G] Package recommendations</h3>
        <p>AI analysis and comparison.</p>
        <table className="comparison-table">
          <thead>
            <tr>
              <th>Package</th>
              <th>Price</th>
              <th>Difference / Notes</th>
            </tr>
          </thead>
          <tbody>
            {recommendationResult.recommendations.map((rec) => (
              <tr key={rec.package.id}>
                <td>{rec.package.name}</td>
                <td>${rec.package.price}/mo</td>
                <td>{rec.differenceFromPrevious ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {recommendationResult.fileUrl && (
          <p><a href={recommendationResult.fileUrl} download>Download file with recommendations</a></p>
        )}
        <button type="button" onClick={goToDebtDiscussion} className="btn btn-primary">
          Continue to debt discussion
        </button>
      </div>
    )
  }

  return null
}
