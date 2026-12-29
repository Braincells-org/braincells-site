/**
 * Shared legal, billing, and contact identity configuration for BrainCells.
 * Blank optional fields are omitted cleanly in the UI until populated.
 */
export const COMPANY = {
  brandName: 'BrainCells',
  siteUrl: (import.meta.env.VITE_SITE_URL as string | undefined) || 'https://braincells-org.pages.dev',
  legalEntityName: 'Prakhar Verma',
  registeredAddress: '',
  supportEmail: 'braincells.organization@gmail.com',
  supportPhone: '',
  grievanceOfficer: '',
  operatingHours: 'Monday–Friday, 10:00–18:00 IST (excluding public holidays)',
  refundWindowDays: 7,
  refundProcessingDays: '5–7 business days',
  digitalDeliveryTimeframe: 'Immediate activation upon verified payment confirmation (up to 15 minutes during gateway reconciliation).',
  lastUpdated: 'December 2026',
} as const;

export const LEGAL_VERSIONS = {
  terms: '2026-12-29',
  privacy: '2026-12-29',
} as const;

export function hasConfiguredSupportEmail(): boolean {
  return Boolean(COMPANY.supportEmail) && !COMPANY.supportEmail.startsWith('[') && COMPANY.supportEmail.includes('@');
}
