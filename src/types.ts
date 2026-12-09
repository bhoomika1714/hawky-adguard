export type ScreenId =
  | 'overview'
  | 'scanner'
  | 'approval'
  | 'monitoring'
  | 'intelligence';

export type Language = 'English' | 'Hindi' | 'Kannada' | 'Tamil' | 'Telugu';

export type MediaType = 'Image' | 'Video';

export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export type CreativeStatus =
  | 'approved'
  | 'rejected'
  | 'awaiting_review'
  | 'high_risk'
  | 'launched'
  | 'meta_approved'
  | 'meta_rejected';

export type MetaRejectionReason =
  | 'Misleading promotional claim'
  | 'Creative content issue'
  | 'Landing-page mismatch'
  | 'Targeting or age restriction'
  | 'Account-level issue'
  | 'Other';

export type RootCauseCategory =
  | 'creative'
  | 'landing page'
  | 'targeting'
  | 'account'
  | 'other';

export interface DetectedIssue {
  id: string;
  title: string;
  severity: RiskLevel;
  policyCategory: string;
  explanation: string;
  suggestedCorrection: string;
  matchedPhrase?: string;
}

export interface ScanResult {
  riskScore: number; // 0 - 100
  riskLevel: RiskLevel;
  issues: DetectedIssue[];
  confidencePct: number;
  uncertaintyNote: string;
  scannedAt: string;
  scannerMode: 'rule-based-demo';
  audioTranscriptionChecked: boolean;
  landingPageParityChecked: boolean;
}

export interface ReviewComment {
  id: string;
  author: string;
  text: string;
  timestamp: string;
  action?: string;
}

export interface CreativeThumbnailSpec {
  badge: string;
  gameTitle: string;
  accentColor: string;
  bgGradient: string;
  subtitle: string;
}

export interface Creative {
  id: string;
  name: string;
  gameName: string;
  mediaType: MediaType;
  mediaName: string;
  mediaUrl?: string; // ObjectURL / DataURL for uploaded image or video
  thumbnailSpec: CreativeThumbnailSpec;
  headline: string;
  primaryText: string;
  cta: string;
  landingPageUrl: string;
  language: Language;
  geography: string;
  monthlySpendShareInr: number;
  version: number;
  status: CreativeStatus;
  firstPassApproved: boolean;
  approvalInvalidated: boolean;
  approvalInvalidatedReason?: string;
  flaggedForReview: boolean;
  flagReason?: string;
  scanResult: ScanResult;
  comments: ReviewComment[];
  createdAt: string;
  updatedAt: string;
  launchedAt?: string;
  metaOutcome?: {
    status: 'Meta Approved' | 'Meta Rejected';
    reason?: MetaRejectionReason;
    detail?: string;
    recordedAt: string;
    simulated: true;
  };
}

export type ValidationStatus =
  | 'pending_validation'
  | 'confirmed_gap'
  | 'policy_ambiguity'
  | 'not_scanner_fault';

export interface RejectionCase {
  id: string;
  creativeId: string;
  creativeName: string;
  gameName: string;
  language: Language;
  mediaType: MediaType;
  isHistorical: boolean;
  originalRiskScore: number;
  originalRiskLevel: RiskLevel;
  originalScanSummary: string;
  metaRejectionReason: MetaRejectionReason;
  metaRejectionDetail: string;
  identifiedMissedSignal: string;
  causeCategory: RootCauseCategory;
  recommendedImprovement: string;
  improvementRuleId?: 'enable_audio_check' | 'enable_lp_parity_check' | 'enable_cash_qualifier_check';
  improvementApplied: boolean;
  validationStatus: ValidationStatus;
  validationNote: string;
  similarCreativeIds: string[];
  flaggedCreativeIds: string[];
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  timestamp: string;
  creativeId?: string;
  creativeName: string;
  action: string;
  tone: 'neutral' | 'success' | 'warning' | 'danger';
}

export interface ScannerConfig {
  audioCheckEnabled: boolean;
  landingPageParityEnabled: boolean;
  strictCashQualifierEnabled: boolean;
}
