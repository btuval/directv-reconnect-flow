import { create } from 'zustand'
import type {
  WorkflowPhase,
  VerificationBranch,
  DebtDiscussionChoice,
  OutcomeType,
  Package,
  PaymentDetails,
  VerificationResult,
  RecommendationResult,
  ViewershipPreference,
  Phase1Step,
} from '../types'

interface ReconnectState {
  // Phase & navigation
  phase: WorkflowPhase
  phase1Step: Phase1Step
  branch: VerificationBranch
  debtChoice: DebtDiscussionChoice
  outcome: OutcomeType

  // Phase 1 data
  callIntent: string
  customerId: string
  verificationSuccess: boolean | null
  previousPackage: Package | null
  currentPackages: Package[]
  likeForLikeResult: VerificationResult | null
  equipmentPresent: boolean

  // Phase 2b
  equipmentMissing: boolean
  viewershipPreferences: ViewershipPreference[]
  viewershipData: Record<string, unknown> | null
  recommendationResult: RecommendationResult | null

  // Debt branch
  selectedPackage: Package | null
  paymentDetails: PaymentDetails | null

  // Actions
  setPhase: (p: WorkflowPhase) => void
  setPhase1Step: (s: Phase1Step) => void
  setBranch: (b: VerificationBranch) => void
  setDebtChoice: (c: DebtDiscussionChoice) => void
  setOutcome: (o: OutcomeType) => void
  setCallIntent: (s: string) => void
  setCustomerId: (s: string) => void
  setVerificationSuccess: (v: boolean | null) => void
  setPreviousPackage: (p: Package | null) => void
  setCurrentPackages: (p: Package[]) => void
  setLikeForLikeResult: (r: VerificationResult | null) => void
  setEquipmentPresent: (v: boolean) => void
  setEquipmentMissing: (v: boolean) => void
  setViewershipPreferences: (v: ViewershipPreference[]) => void
  setViewershipData: (v: Record<string, unknown> | null) => void
  setRecommendationResult: (r: RecommendationResult | null) => void
  setSelectedPackage: (p: Package | null) => void
  setPaymentDetails: (p: PaymentDetails | null) => void
  reset: () => void
}

const initialState = {
  phase: 'phase1_entry' as WorkflowPhase,
  phase1Step: 1 as Phase1Step,
  branch: null as VerificationBranch,
  debtChoice: null as DebtDiscussionChoice,
  outcome: null as OutcomeType,
  callIntent: '',
  customerId: '',
  verificationSuccess: null as boolean | null,
  previousPackage: null as Package | null,
  currentPackages: [] as Package[],
  likeForLikeResult: null as VerificationResult | null,
  equipmentPresent: true,
  equipmentMissing: false,
  viewershipPreferences: [] as ViewershipPreference[],
  viewershipData: null as Record<string, unknown> | null,
  recommendationResult: null as RecommendationResult | null,
  selectedPackage: null as Package | null,
  paymentDetails: null as PaymentDetails | null,
}

export const useReconnectStore = create<ReconnectState>((set) => ({
  ...initialState,
  setPhase: (phase) => set({ phase }),
  setPhase1Step: (phase1Step) => set({ phase1Step }),
  setBranch: (branch) => set({ branch }),
  setDebtChoice: (debtChoice) => set({ debtChoice }),
  setOutcome: (outcome) => set({ outcome }),
  setCallIntent: (callIntent) => set({ callIntent }),
  setCustomerId: (customerId) => set({ customerId }),
  setVerificationSuccess: (verificationSuccess) => set({ verificationSuccess }),
  setPreviousPackage: (previousPackage) => set({ previousPackage }),
  setCurrentPackages: (currentPackages) => set({ currentPackages }),
  setLikeForLikeResult: (likeForLikeResult) => set({ likeForLikeResult }),
  setEquipmentPresent: (equipmentPresent) => set({ equipmentPresent }),
  setEquipmentMissing: (equipmentMissing) => set({ equipmentMissing }),
  setViewershipPreferences: (viewershipPreferences) => set({ viewershipPreferences }),
  setViewershipData: (viewershipData) => set({ viewershipData }),
  setRecommendationResult: (recommendationResult) => set({ recommendationResult }),
  setSelectedPackage: (selectedPackage) => set({ selectedPackage }),
  setPaymentDetails: (paymentDetails) => set({ paymentDetails }),
  reset: () => set(initialState),
}))
