import type {
  Customer,
  Package,
  PaymentDetails,
  VerificationResult,
  RecommendationResult,
  ViewershipPreference,
} from '../types'

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))

// Mock data
const MOCK_PACKAGES: Package[] = [
  { id: 'p1', name: 'Entertainment', channels: ['ABC', 'CBS', 'NBC', 'Fox'], price: 64.99, available: true },
  { id: 'p2', name: 'Choice', channels: ['Entertainment', 'ESPN', 'TNT'], price: 84.99, available: true },
  { id: 'p3', name: 'Ultimate', channels: ['Choice', 'HBO', 'Showtime'], price: 114.99, available: true },
]

export const reconnectApi = {
  async verifyCustomer(customerId: string): Promise<{ success: boolean; customer?: Customer }> {
    await delay(600)
    const inList = customerId.length >= 3 && !customerId.startsWith('0')
    return {
      success: inList,
      customer: inList ? { id: customerId, name: 'Sample Customer', isInReconnectList: true } : undefined,
    }
  },

  async getPreviousPackage(customerId: string): Promise<Package | null> {
    await delay(500)
    return { ...MOCK_PACKAGES[0], id: 'prev-' + customerId }
  },

  async getCurrentPackages(): Promise<Package[]> {
    await delay(500)
    return [...MOCK_PACKAGES]
  },

  async runLikeForLikeVerification(
    _previous: Package,
    _current: Package[],
    equipmentPresent = true
  ): Promise<VerificationResult> {
    await delay(700)
    if (!equipmentPresent) {
      return { success: false, differences: [{ criterion: 'equipment', message: 'Equipment is missing.' }] }
    }
    // Randomize for demo: 50% happy path
    const success = Math.random() > 0.5
    if (success) {
      return { success: true, differences: [] }
    }
    return {
      success: false,
      differences: [
        { criterion: 'price', message: 'Price has changed since disconnect.' },
        { criterion: 'channel_lineup', message: 'Channel lineup differs from previous package.' },
      ],
    }
  },

  async saveCallIntent(_intent: string): Promise<void> {
    await delay(200)
  },
  async savePreviousPackage(_customerId: string, _pkg: Package): Promise<void> {
    await delay(200)
  },
  async saveCurrentPackages(_packages: Package[]): Promise<void> {
    await delay(200)
  },

  // Happy path
  async processDebtPayment(_customerId: string, _details: PaymentDetails): Promise<{ success: boolean }> {
    await delay(800)
    return { success: true }
  },
  async updatePaymentInfo(_customerId: string, _details: PaymentDetails): Promise<{ success: boolean }> {
    await delay(500)
    return { success: true }
  },
  async updateCallIntent(_customerId: string, _intent: string): Promise<void> {
    await delay(300)
  },
  async applyReceiverServices(_customerId: string): Promise<void> {
    await delay(500)
  },
  async savePackage(_customerId: string, _pkg: Package): Promise<void> {
    await delay(300)
  },
  async reconnectCustomer(_customerId: string): Promise<{ success: boolean }> {
    await delay(700)
    return { success: true }
  },

  // Unhappy path
  async escalateToCustomerCare(_reason: string): Promise<{ ticketId: string }> {
    await delay(500)
    return { ticketId: 'ESC-' + Date.now() }
  },
  async getViewershipData(customerId: string): Promise<{ shows?: string[]; channels?: string[] } | null> {
    await delay(600)
    if (customerId.startsWith('9')) return null
    return { shows: ['Sports', 'News'], channels: ['ESPN', 'CNN'] }
  },
  async getPackageRecommendations(
    _viewershipData: Record<string, unknown> | null,
    _answers: ViewershipPreference[]
  ): Promise<RecommendationResult> {
    await delay(1200)
    return {
      recommendations: MOCK_PACKAGES.slice(0, 2).map((p) => ({
        package: p,
        differenceFromPrevious: 'Similar channels, updated pricing.',
        matchScore: 85,
      })),
      comparisonTable: [
        { package: 'Entertainment', price: 64.99, channels: '100+' },
        { package: 'Choice', price: 84.99, channels: '150+' },
      ],
      fileUrl: '/recommendations.pdf',
    }
  },

  // Debt branch
  async updateCustomerPackage(_customerId: string, _pkg: Package): Promise<void> {
    await delay(400)
  },
}
