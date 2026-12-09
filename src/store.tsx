import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createInitialActivities,
  createInitialCreatives,
  createInitialRejections,
} from './demoData';
import {
  buildRejectionAnalysis,
  findSimilarCreatives,
  ScanInput,
} from './scanner';
import {
  ActivityItem,
  Creative,
  MetaRejectionReason,
  RejectionCase,
  ScannerConfig,
  ScanResult,
  ScreenId,
  ValidationStatus,
} from './types';
import { uid } from './utils';

const STORAGE_KEY = 'hawky_adguard_mvp_v1';

interface PersistedState {
  creatives: Creative[];
  rejections: RejectionCase[];
  activities: ActivityItem[];
  scannerConfig: ScannerConfig;
}

interface SaveCreativePayload extends ScanInput {
  id?: string;
  name: string;
  gameName: string;
  mediaUrl?: string;
  scanResult: ScanResult;
}

interface HawkyContextValue {
  activeScreen: ScreenId;
  setActiveScreen: (screen: ScreenId) => void;
  creatives: Creative[];
  rejections: RejectionCase[];
  activities: ActivityItem[];
  scannerConfig: ScannerConfig;
  scannerEditId: string | null;
  openInScanner: (creativeId: string | null) => void;
  selectedRejectionId: string | null;
  openInIntelligence: (rejectionId: string | null) => void;
  saveScannedCreative: (payload: SaveCreativePayload) => Creative;
  reviewCreative: (
    id: string,
    decision: 'approve' | 'reject',
    commentText: string
  ) => void;
  addComment: (id: string, commentText: string) => void;
  launchCreative: (id: string) => { ok: boolean; error?: string };
  simulateMetaOutcome: (
    id: string,
    outcome: 'Meta Approved' | 'Meta Rejected',
    reason?: MetaRejectionReason,
    detail?: string
  ) => string | null;
  validateRejectionCase: (
    caseId: string,
    status: ValidationStatus,
    note: string
  ) => void;
  applyRecommendedImprovement: (caseId: string) => void;
  flagSimilarCreatives: (caseId: string, creativeIds: string[]) => number;
  resetDemoData: () => void;
}

const HawkyContext = createContext<HawkyContextValue | null>(null);

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (
        Array.isArray(parsed.creatives) &&
        parsed.creatives.length > 0 &&
        Array.isArray(parsed.rejections)
      ) {
        return parsed;
      }
    }
  } catch {
    // Ignore corrupted storage and fall back to seed data
  }
  const creatives = createInitialCreatives();
  return {
    creatives,
    rejections: createInitialRejections(),
    activities: createInitialActivities(creatives),
    scannerConfig: {
      audioCheckEnabled: false,
      landingPageParityEnabled: false,
      strictCashQualifierEnabled: false,
    },
  };
}

export const HawkyProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [activeScreen, setActiveScreen] = useState<ScreenId>('overview');
  const [scannerEditId, setScannerEditId] = useState<string | null>(null);
  const [selectedRejectionId, setSelectedRejectionId] = useState<string | null>(
    () => loadInitialState().rejections[0]?.id ?? null
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // If a huge uploaded video dataURL exceeds quota, strip mediaUrl before persisting
      try {
        const compact: PersistedState = {
          ...state,
          creatives: state.creatives.map((c) =>
            c.mediaUrl && c.mediaUrl.startsWith('data:') && c.mediaUrl.length > 100000
              ? { ...c, mediaUrl: undefined }
              : c
          ),
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
      } catch {
        // Ignore
      }
    }
  }, [state]);

  const openInScanner = (creativeId: string | null) => {
    setScannerEditId(creativeId);
    setActiveScreen('scanner');
  };

  const openInIntelligence = (rejectionId: string | null) => {
    if (rejectionId) setSelectedRejectionId(rejectionId);
    setActiveScreen('intelligence');
  };

  const pushActivity = (
    prev: ActivityItem[],
    item: Omit<ActivityItem, 'id' | 'timestamp'>
  ): ActivityItem[] => {
    return [
      {
        id: uid('act'),
        timestamp: new Date().toISOString(),
        ...item,
      },
      ...prev,
    ].slice(0, 25);
  };

  const saveScannedCreative = (payload: SaveCreativePayload): Creative => {
    const nowIso = new Date().toISOString();
    const isHighOrCrit =
      payload.scanResult.riskLevel === 'High' ||
      payload.scanResult.riskLevel === 'Critical';
    const nextStatus = isHighOrCrit ? 'high_risk' : 'awaiting_review';

    let savedCreative!: Creative;

    setState((prev) => {
      const existing = payload.id
        ? prev.creatives.find((c) => c.id === payload.id)
        : undefined;

      if (existing) {
        const wasApprovedOrLaunched =
          existing.status === 'approved' ||
          existing.status === 'launched' ||
          existing.status === 'meta_approved';
        const nextVersion = existing.version + 1;
        const comments = [...existing.comments];

        if (wasApprovedOrLaunched) {
          comments.unshift({
            id: uid('cm'),
            author: 'Hawky Guardrail',
            text: `Creative edited to v${nextVersion}. Previous approval invalidated — fresh review required before launch.`,
            timestamp: nowIso,
            action: 'Approval Invalidated',
          });
        } else {
          comments.unshift({
            id: uid('cm'),
            author: 'Hawky Scanner',
            text: `Rescanned as v${nextVersion} (Risk: ${payload.scanResult.riskScore}/100 ${payload.scanResult.riskLevel}).`,
            timestamp: nowIso,
          });
        }

        savedCreative = {
          ...existing,
          name: payload.name.trim() || existing.name,
          gameName: payload.gameName.trim() || existing.gameName,
          mediaType: payload.mediaType,
          mediaName: payload.mediaName || existing.mediaName,
          mediaUrl: payload.mediaUrl ?? existing.mediaUrl,
          headline: payload.headline,
          primaryText: payload.primaryText,
          cta: payload.cta,
          landingPageUrl: payload.landingPageUrl,
          language: payload.language,
          geography: payload.geography,
          version: nextVersion,
          status: nextStatus,
          approvalInvalidated: wasApprovedOrLaunched,
          approvalInvalidatedReason: wasApprovedOrLaunched
            ? `Modified at v${nextVersion} after prior approval — fresh human review required`
            : undefined,
          flaggedForReview: false,
          flagReason: undefined,
          scanResult: payload.scanResult,
          comments,
          updatedAt: nowIso,
          metaOutcome: wasApprovedOrLaunched ? undefined : existing.metaOutcome,
        };

        return {
          ...prev,
          creatives: prev.creatives.map((c) =>
            c.id === existing.id ? savedCreative : c
          ),
          activities: pushActivity(prev.activities, {
            creativeId: savedCreative.id,
            creativeName: savedCreative.name,
            action: wasApprovedOrLaunched
              ? `Edited to v${nextVersion} — prior approval invalidated (Score: ${payload.scanResult.riskScore}/100)`
              : `Rescanned v${nextVersion} (Score: ${payload.scanResult.riskScore}/100 ${payload.scanResult.riskLevel})`,
            tone: isHighOrCrit ? 'warning' : 'neutral',
          }),
        };
      }

      savedCreative = {
        id: uid('cr'),
        name:
          payload.name.trim() ||
          `${payload.gameName || 'Gaming'} — ${payload.language} ${payload.mediaType}`,
        gameName: payload.gameName.trim() || 'Hawky Gaming App',
        mediaType: payload.mediaType,
        mediaName: payload.mediaName || `creative_${payload.language.toLowerCase()}.png`,
        mediaUrl: payload.mediaUrl,
        thumbnailSpec: {
          badge: payload.language.toUpperCase(),
          gameTitle: payload.gameName.trim() || 'Gaming Campaign',
          accentColor: isHighOrCrit ? '#f97316' : '#3b82f6',
          bgGradient: isHighOrCrit
            ? 'linear-gradient(135deg, #7c2d12 0%, #0f172a 100%)'
            : 'linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%)',
          subtitle: `${payload.mediaType} • ${payload.cta}`,
        },
        headline: payload.headline,
        primaryText: payload.primaryText,
        cta: payload.cta,
        landingPageUrl: payload.landingPageUrl,
        language: payload.language,
        geography: payload.geography,
        monthlySpendShareInr: 3200000,
        version: 1,
        status: nextStatus,
        firstPassApproved: false,
        approvalInvalidated: false,
        flaggedForReview: false,
        scanResult: payload.scanResult,
        comments: [
          {
            id: uid('cm'),
            author: 'Hawky Scanner',
            text: `Initial scan v1 completed (${payload.scanResult.riskScore}/100 ${payload.scanResult.riskLevel}).`,
            timestamp: nowIso,
          },
        ],
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      return {
        ...prev,
        creatives: [savedCreative, ...prev.creatives],
        activities: pushActivity(prev.activities, {
          creativeId: savedCreative.id,
          creativeName: savedCreative.name,
          action: `Uploaded & scanned v1 (${payload.scanResult.riskScore}/100 ${payload.scanResult.riskLevel})`,
          tone: isHighOrCrit ? 'warning' : 'neutral',
        }),
      };
    });

    setScannerEditId(savedCreative.id);
    return savedCreative;
  };

  const reviewCreative = (
    id: string,
    decision: 'approve' | 'reject',
    commentText: string
  ) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const target = prev.creatives.find((c) => c.id === id);
      if (!target) return prev;

      const nextStatus = decision === 'approve' ? 'approved' : 'rejected';
      const defaultComment =
        decision === 'approve'
          ? `Approved v${target.version} after compliance review.`
          : `Rejected v${target.version} during internal compliance review.`;

      const updated: Creative = {
        ...target,
        status: nextStatus,
        approvalInvalidated: false,
        approvalInvalidatedReason: undefined,
        flaggedForReview: false,
        flagReason: undefined,
        firstPassApproved:
          decision === 'approve'
            ? target.version === 1 && !target.approvalInvalidated
            : false,
        comments: [
          {
            id: uid('cm'),
            author: 'Compliance Reviewer',
            text: commentText.trim() || defaultComment,
            timestamp: nowIso,
            action: decision === 'approve' ? 'Approved' : 'Rejected',
          },
          ...target.comments,
        ],
        updatedAt: nowIso,
      };

      return {
        ...prev,
        creatives: prev.creatives.map((c) => (c.id === id ? updated : c)),
        activities: pushActivity(prev.activities, {
          creativeId: updated.id,
          creativeName: updated.name,
          action:
            decision === 'approve'
              ? `Approved v${updated.version} in Approval Center`
              : `Rejected v${updated.version} in Approval Center`,
          tone: decision === 'approve' ? 'success' : 'danger',
        }),
      };
    });
  };

  const addComment = (id: string, commentText: string) => {
    if (!commentText.trim()) return;
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      creatives: prev.creatives.map((c) =>
        c.id === id
          ? {
              ...c,
              comments: [
                {
                  id: uid('cm'),
                  author: 'Compliance Reviewer',
                  text: commentText.trim(),
                  timestamp: nowIso,
                },
                ...c.comments,
              ],
              updatedAt: nowIso,
            }
          : c
      ),
    }));
  };

  const launchCreative = (id: string): { ok: boolean; error?: string } => {
    const target = state.creatives.find((c) => c.id === id);
    if (!target) return { ok: false, error: 'Creative not found.' };

    if (target.scanResult.riskLevel === 'Critical') {
      return {
        ok: false,
        error:
          'Launch blocked: Creative has unresolved Critical risk issues. Edit copy and rescan first.',
      };
    }
    if (target.approvalInvalidated) {
      return {
        ok: false,
        error:
          'Launch blocked: Previous approval was invalidated after edits. Re-approve in Approval Center first.',
      };
    }
    if (target.flaggedForReview) {
      return {
        ok: false,
        error:
          'Launch blocked: Creative was flagged by Rejection Intelligence for review.',
      };
    }
    if (target.status !== 'approved') {
      return {
        ok: false,
        error: 'Launch blocked: Creative must be Approved before demo launch.',
      };
    }

    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      creatives: prev.creatives.map((c) =>
        c.id === id
          ? {
              ...c,
              status: 'launched',
              launchedAt: nowIso,
              updatedAt: nowIso,
              comments: [
                {
                  id: uid('cm'),
                  author: 'Campaign Ops',
                  text: `Demo Launch triggered on v${c.version}. Now tracked in Ad Monitoring.`,
                  timestamp: nowIso,
                  action: 'Launched',
                },
                ...c.comments,
              ],
            }
          : c
      ),
      activities: pushActivity(prev.activities, {
        creativeId: target.id,
        creativeName: target.name,
        action: `Demo Launched v${target.version} to Ad Monitoring`,
        tone: 'success',
      }),
    }));

    return { ok: true };
  };

  const simulateMetaOutcome = (
    id: string,
    outcome: 'Meta Approved' | 'Meta Rejected',
    reason: MetaRejectionReason = 'Misleading promotional claim',
    detail = ''
  ): string | null => {
    const nowIso = new Date().toISOString();
    let createdCaseId: string | null = null;

    setState((prev) => {
      const target = prev.creatives.find((c) => c.id === id);
      if (!target) return prev;

      const updatedCreative: Creative = {
        ...target,
        status: outcome === 'Meta Approved' ? 'meta_approved' : 'meta_rejected',
        metaOutcome: {
          status: outcome,
          reason: outcome === 'Meta Rejected' ? reason : undefined,
          detail: outcome === 'Meta Rejected' ? detail : undefined,
          recordedAt: nowIso,
          simulated: true,
        },
        updatedAt: nowIso,
      };

      let nextRejections = prev.rejections;

      if (outcome === 'Meta Rejected') {
        const analysis = buildRejectionAnalysis(target, reason, detail);
        const similar = findSimilarCreatives(
          {
            creativeId: target.id,
            causeCategory: analysis.causeCategory,
            mediaType: target.mediaType,
            metaRejectionReason: reason,
            language: target.language,
          },
          prev.creatives
        );
        const newCaseId = uid('rej');
        createdCaseId = newCaseId;
        const newCase: RejectionCase = {
          id: newCaseId,
          ...analysis,
          similarCreativeIds: similar.map((s) => s.creative.id),
          flaggedCreativeIds: [],
          createdAt: nowIso,
        };
        nextRejections = [newCase, ...prev.rejections];
      }

      return {
        ...prev,
        creatives: prev.creatives.map((c) =>
          c.id === id ? updatedCreative : c
        ),
        rejections: nextRejections,
        activities: pushActivity(prev.activities, {
          creativeId: target.id,
          creativeName: target.name,
          action:
            outcome === 'Meta Approved'
              ? 'Simulated Meta Outcome: Approved'
              : `Simulated Meta Outcome: Rejected (${reason})`,
          tone: outcome === 'Meta Approved' ? 'success' : 'danger',
        }),
      };
    });

    if (createdCaseId) {
      setSelectedRejectionId(createdCaseId);
    }
    return createdCaseId;
  };

  const validateRejectionCase = (
    caseId: string,
    status: ValidationStatus,
    note: string
  ) => {
    setState((prev) => {
      const target = prev.rejections.find((r) => r.id === caseId);
      if (!target) return prev;
      return {
        ...prev,
        rejections: prev.rejections.map((r) =>
          r.id === caseId
            ? {
                ...r,
                validationStatus: status,
                validationNote: note.trim() || r.validationNote,
              }
            : r
        ),
        activities: pushActivity(prev.activities, {
          creativeId: target.creativeId,
          creativeName: target.creativeName,
          action: `Human validation saved: ${status.replace('_', ' ')}`,
          tone: 'neutral',
        }),
      };
    });
  };

  const applyRecommendedImprovement = (caseId: string) => {
    setState((prev) => {
      const target = prev.rejections.find((r) => r.id === caseId);
      if (!target) return prev;

      const nextConfig = { ...prev.scannerConfig };
      if (target.improvementRuleId === 'enable_audio_check') {
        nextConfig.audioCheckEnabled = true;
      } else if (target.improvementRuleId === 'enable_lp_parity_check') {
        nextConfig.landingPageParityEnabled = true;
      } else if (target.improvementRuleId === 'enable_cash_qualifier_check') {
        nextConfig.strictCashQualifierEnabled = true;
      }

      return {
        ...prev,
        scannerConfig: nextConfig,
        rejections: prev.rejections.map((r) =>
          r.id === caseId ? { ...r, improvementApplied: true } : r
        ),
        activities: pushActivity(prev.activities, {
          creativeName: target.creativeName,
          action: `Applied scanner improvement from Rejection Intelligence`,
          tone: 'success',
        }),
      };
    });
  };

  const flagSimilarCreatives = (
    caseId: string,
    creativeIds: string[]
  ): number => {
    if (creativeIds.length === 0) return 0;
    const nowIso = new Date().toISOString();
    const idSet = new Set(creativeIds);
    const count = state.creatives.filter((c) => idSet.has(c.id)).length;

    setState((prev) => {
      const targetCase = prev.rejections.find((r) => r.id === caseId);
      if (!targetCase) return prev;

      const nextCreatives = prev.creatives.map((c) => {
        if (!idSet.has(c.id)) return c;
        const wasApprovedOrLaunched =
          c.status === 'approved' ||
          c.status === 'launched' ||
          c.status === 'meta_approved';

        return {
          ...c,
          flaggedForReview: true,
          flagReason: `Flagged by Rejection Intelligence (${targetCase.metaRejectionReason}): ${targetCase.identifiedMissedSignal}`,
          status:
            c.status === 'high_risk' || c.status === 'rejected'
              ? c.status
              : ('awaiting_review' as const),
          approvalInvalidated: wasApprovedOrLaunched ? true : c.approvalInvalidated,
          approvalInvalidatedReason: wasApprovedOrLaunched
            ? `Approval paused — flagged for similarity to "${targetCase.creativeName}"`
            : c.approvalInvalidatedReason,
          comments: [
            {
              id: uid('cm'),
              author: 'Rejection Intelligence',
              text: `Flagged for human review due to similarity with Meta rejection "${targetCase.creativeName}" (${targetCase.metaRejectionReason}).`,
              timestamp: nowIso,
              action: 'Flagged for Review',
            },
            ...c.comments,
          ],
          updatedAt: nowIso,
        };
      });

      const mergedFlagged = Array.from(
        new Set([...targetCase.flaggedCreativeIds, ...creativeIds])
      );

      return {
        ...prev,
        creatives: nextCreatives,
        rejections: prev.rejections.map((r) =>
          r.id === caseId ? { ...r, flaggedCreativeIds: mergedFlagged } : r
        ),
        activities: pushActivity(prev.activities, {
          creativeName: targetCase.creativeName,
          action: `Flagged ${creativeIds.length} similar creative(s) for human review`,
          tone: 'warning',
        }),
      };
    });

    return count;
  };

  const resetDemoData = () => {
    const creatives = createInitialCreatives();
    const fresh: PersistedState = {
      creatives,
      rejections: createInitialRejections(),
      activities: createInitialActivities(creatives),
      scannerConfig: {
        audioCheckEnabled: false,
        landingPageParityEnabled: false,
        strictCashQualifierEnabled: false,
      },
    };
    setState(fresh);
    setScannerEditId(null);
    setSelectedRejectionId(fresh.rejections[0]?.id ?? null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <HawkyContext.Provider
      value={{
        activeScreen,
        setActiveScreen,
        creatives: state.creatives,
        rejections: state.rejections,
        activities: state.activities,
        scannerConfig: state.scannerConfig,
        scannerEditId,
        openInScanner,
        selectedRejectionId,
        openInIntelligence,
        saveScannedCreative,
        reviewCreative,
        addComment,
        launchCreative,
        simulateMetaOutcome,
        validateRejectionCase,
        applyRecommendedImprovement,
        flagSimilarCreatives,
        resetDemoData,
      }}
    >
      {children}
    </HawkyContext.Provider>
  );
};

export function useHawky(): HawkyContextValue {
  const ctx = useContext(HawkyContext);
  if (!ctx) throw new Error('useHawky must be used inside HawkyProvider');
  return ctx;
}
