// Workflow phase and branch enums
export type WorkflowPhase =
  | 'phase1_entry'
  | 'phase2_verification_result'
  | 'phase2a_happy'
  | 'phase2b_unhappy'
  | 'phase3_debt_discussion'
  | 'outcome'

export type VerificationBranch = 'happy' | 'unhappy' | null

export type DebtDiscussionChoice = 'agrees' | 'does_not_agree' | null

export type OutcomeType =
  | 'customer_reconnected'
  | 'debt_paid_not_reconnected'
  | 'escalated_to_care'
  | null

// Domain types
export interface Customer {
  id: string
  name?: string
  isInReconnectList: boolean
}

export interface Package {
  id: string
  name: string
  channels: string[]
  price: number
  available?: boolean
}

export interface PaymentDetails {
  cardLast4?: string
  billingZip?: string
  saveForRecurring?: boolean
}

export interface LikeForLikeDifference {
  criterion: 'availability' | 'channel_lineup' | 'price' | 'equipment'
  message: string
}

export interface VerificationResult {
  success: boolean
  differences: LikeForLikeDifference[]
}

export interface ViewershipPreference {
  questionId: string
  question: string
  answer: string
}

export interface PackageRecommendation {
  package: Package
  differenceFromPrevious?: string
  matchScore?: number
}

export interface RecommendationResult {
  recommendations: PackageRecommendation[]
  comparisonTable?: Record<string, unknown>[]
  fileUrl?: string
}

// Phase 1 step index for stepper
export type Phase1Step = 1 | 2 | 3 | 4 | 5
