import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  Flag,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { findSimilarCreatives } from '../scanner';
import { useHawky } from '../store';
import { ValidationStatus } from '../types';
import {
  formatTimeAgo,
  riskBadgeClass,
  statusBadgeClass,
  statusLabel,
} from '../utils';

export const IntelligenceScreen: React.FC = () => {
  const {
    creatives,
    rejections,
    selectedRejectionId,
    openInIntelligence,
    validateRejectionCase,
    applyRecommendedImprovement,
    flagSimilarCreatives,
    setActiveScreen,
  } = useHawky();

  const selectedCase =
    rejections.find((r) => r.id === selectedRejectionId) ?? rejections[0] ?? null;

  const [validationStatus, setValidationStatus] = useState<ValidationStatus>(
    selectedCase?.validationStatus ?? 'pending_validation'
  );
  const [validationNote, setValidationNote] = useState(
    selectedCase?.validationNote ?? ''
  );
  const [searchedCaseId, setSearchedCaseId] = useState<string | null>(
    selectedCase?.id ?? null
  );
  const [selectedSimilarIds, setSelectedSimilarIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string>('');

  useEffect(() => {
    if (selectedCase) {
      setValidationStatus(selectedCase.validationStatus);
      setValidationNote(selectedCase.validationNote);
      setSearchedCaseId(selectedCase.id);
      setFeedback('');
    }
  }, [selectedCase?.id]);

  const similarMatches = useMemo(() => {
    if (!selectedCase || searchedCaseId !== selectedCase.id) return [];
    return findSimilarCreatives(
      {
        creativeId: selectedCase.creativeId,
        causeCategory: selectedCase.causeCategory,
        mediaType: selectedCase.mediaType,
        metaRejectionReason: selectedCase.metaRejectionReason,
        language: selectedCase.language,
      },
      creatives
    );
  }, [selectedCase, searchedCaseId, creatives]);

  useEffect(() => {
    setSelectedSimilarIds(similarMatches.map((m) => m.creative.id));
  }, [selectedCase?.id, similarMatches.length]);

  const totalFlaggedCount = creatives.filter((c) => c.flaggedForReview).length;

  const handleSaveValidation = () => {
    if (!selectedCase) return;
    validateRejectionCase(selectedCase.id, validationStatus, validationNote);
    setFeedback(
      'Human validation saved. Scanner improvements and flagging are ready.'
    );
  };

  const handleApplyImprovement = () => {
    if (!selectedCase) return;
    applyRecommendedImprovement(selectedCase.id);
    setFeedback(
      'Recommended check enabled in the Rule-Based Demo Scanner (no autonomous AI retraining).'
    );
  };

  const handleFlagSelected = () => {
    if (!selectedCase || selectedSimilarIds.length === 0) return;
    const count = flagSimilarCreatives(selectedCase.id, selectedSimilarIds);
    setFeedback(
      `Flagged ${count} similar creative(s) for human review in Approval Center (any prior approvals invalidated).`
    );
  };

  const toggleSimilarId = (id: string) => {
    setSelectedSimilarIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const validationLabel = (s: ValidationStatus) => {
    switch (s) {
      case 'pending_validation':
        return 'Pending Human Validation';
      case 'confirmed_gap':
        return 'Confirmed Scanner Gap';
      case 'policy_ambiguity':
        return 'Policy Ambiguity';
      case 'not_scanner_fault':
        return 'Non-Creative / Account Issue';
    }
  };

  return (
    <div className="screen-wrap">
      <div className="screen-header">
        <div>
          <h1 className="screen-title">Rejection Intelligence</h1>
          <p className="screen-subtitle">
            Compare Hawky scores with Meta rejections, validate root causes, and
            flag similar risky creatives before repeat rejections
          </p>
        </div>
        <div className="header-actions">
          <div className="flagged-counter-pill">
            <Flag size={14} />
            <span>
              <strong>{totalFlaggedCount}</strong> Creative(s) Flagged for Review
            </span>
          </div>
          {totalFlaggedCount > 0 && (
            <button
              className="btn btn-primary"
              onClick={() => setActiveScreen('approval')}
            >
              Review Flagged in Approval Center →
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div className="banner-success">
          <CheckCircle2 size={16} />
          <span>{feedback}</span>
        </div>
      )}

      <div className="split-pane">
        {/* Left: Rejection Cases List */}
        <div className="card queue-pane">
          <div className="card-header">
            <h2>Meta Rejection Cases ({rejections.length})</h2>
          </div>
          <div className="queue-list">
            {rejections.map((rej) => (
              <button
                key={rej.id}
                className={`queue-item ${
                  selectedCase?.id === rej.id ? 'selected' : ''
                }`}
                onClick={() => openInIntelligence(rej.id)}
              >
                <div className="queue-item-top">
                  <span className="queue-item-title">{rej.creativeName}</span>
                </div>
                <div className="queue-item-meta">
                  <span className={riskBadgeClass(rej.originalRiskLevel)}>
                    Original: {rej.originalRiskScore}/100
                  </span>
                  <span className="badge badge-critical">
                    {rej.metaRejectionReason}
                  </span>
                </div>
                <div className="queue-item-sub">
                  <span>
                    Cause: <strong>{rej.causeCategory}</strong> •{' '}
                    {rej.mediaType} ({rej.language})
                  </span>
                  <span>{formatTimeAgo(rej.createdAt)}</span>
                </div>
                <div className="queue-item-sub">
                  <span
                    className={`badge ${
                      rej.validationStatus === 'pending_validation'
                        ? 'badge-medium'
                        : 'badge-info'
                    }`}
                  >
                    {validationLabel(rej.validationStatus)}
                  </span>
                  {rej.flaggedCreativeIds.length > 0 && (
                    <span className="text-red font-medium">
                      {rej.flaggedCreativeIds.length} Flagged
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Detailed RCA & Similar Creatives */}
        <div className="card detail-pane">
          {!selectedCase ? (
            <div className="empty-scan-box">
              <BrainCircuit size={28} className="muted-icon" />
              <h3>No rejection cases recorded</h3>
              <p className="muted-sm">
                Simulate a Meta Rejection in Ad Monitoring to analyze missed
                signals here.
              </p>
            </div>
          ) : (
            <div className="intel-detail">
              <div className="review-header">
                <div>
                  <div className="review-title-row">
                    <h2>{selectedCase.creativeName}</h2>
                    <span className="badge badge-info">
                      {selectedCase.isHistorical
                        ? 'Historical Example'
                        : 'Simulated Meta Rejection'}
                    </span>
                  </div>
                  <div className="muted-xs">
                    {selectedCase.gameName} • {selectedCase.language} •{' '}
                    {selectedCase.mediaType} • Recorded{' '}
                    {formatTimeAgo(selectedCase.createdAt)}
                  </div>
                </div>
                <span className="cause-pill">
                  Root Cause: <strong>{selectedCase.causeCategory}</strong>
                </span>
              </div>

              {/* 1 & 2: Original Hawky Assessment vs Meta Rejection */}
              <div className="compare-grid">
                <div className="compare-box">
                  <div className="compare-label">
                    1. Original Hawky Risk Assessment
                  </div>
                  <div className="compare-score-row">
                    <span className="big-score">
                      {selectedCase.originalRiskScore}/100
                    </span>
                    <span
                      className={riskBadgeClass(selectedCase.originalRiskLevel)}
                    >
                      {selectedCase.originalRiskLevel} Risk
                    </span>
                  </div>
                  <p className="muted-sm">{selectedCase.originalScanSummary}</p>
                </div>

                <div className="compare-box compare-meta">
                  <div className="compare-label">
                    2. Meta Rejection Outcome{' '}
                    {selectedCase.isHistorical ? '(Historical)' : '(Simulated)'}
                  </div>
                  <div className="compare-score-row">
                    <span className="badge badge-critical">
                      {selectedCase.metaRejectionReason}
                    </span>
                  </div>
                  <p className="muted-sm">{selectedCase.metaRejectionDetail}</p>
                </div>
              </div>

              {/* 3: Human Validation Step First */}
              <div className="validation-box">
                <div className="validation-header">
                  <ShieldCheck size={16} />
                  <h3>
                    3. Human Validation of Rejection Reason (Required Before
                    System Update)
                  </h3>
                </div>
                <p className="muted-xs">
                  Hawky does not auto-retrain AI models or assume every Meta
                  rejection proves the scanner was wrong. Confirm whether this
                  rejection represents a scanner gap, policy ambiguity, or
                  external targeting/account factor.
                </p>
                <div className="validation-controls">
                  <select
                    value={validationStatus}
                    onChange={(e) =>
                      setValidationStatus(e.target.value as ValidationStatus)
                    }
                  >
                    <option value="pending_validation">
                      Pending Human Validation
                    </option>
                    <option value="confirmed_gap">
                      Confirmed Scanner Gap (Hawky missed a signal)
                    </option>
                    <option value="policy_ambiguity">
                      Policy Ambiguity (Needs reviewer guideline)
                    </option>
                    <option value="not_scanner_fault">
                      Account / Targeting / False Positive (Hawky accurate)
                    </option>
                  </select>
                  <input
                    type="text"
                    placeholder="Add human validation rationale..."
                    value={validationNote}
                    onChange={(e) => setValidationNote(e.target.value)}
                  />
                  <button
                    className="btn btn-primary"
                    onClick={handleSaveValidation}
                  >
                    Save Validation
                  </button>
                </div>
              </div>

              {/* 4 & 5: Missed Signal & System Improvement */}
              <div className="rca-grid">
                <div className="rca-card">
                  <div className="rca-title">
                    <AlertTriangle size={15} className="text-orange" />
                    <span>Identified Missed Signal</span>
                  </div>
                  <p>{selectedCase.identifiedMissedSignal}</p>
                </div>

                <div className="rca-card">
                  <div className="rca-title">
                    <Sparkles size={15} className="text-blue" />
                    <span>Recommended Scanning Improvement</span>
                  </div>
                  <p>{selectedCase.recommendedImprovement}</p>
                  <div className="rca-action">
                    {selectedCase.improvementApplied ? (
                      <span className="badge badge-low">
                        ✓ Rule Enabled in Demo Scanner
                      </span>
                    ) : (
                      <button
                        className="btn btn-sm btn-secondary"
                        disabled={
                          selectedCase.validationStatus === 'pending_validation' ||
                          selectedCase.validationStatus === 'not_scanner_fault'
                        }
                        onClick={handleApplyImprovement}
                        title={
                          selectedCase.validationStatus === 'pending_validation'
                            ? 'Save human validation first'
                            : selectedCase.validationStatus === 'not_scanner_fault'
                            ? 'Marked as non-scanner issue'
                            : 'Apply deterministic rule to demo scanner'
                        }
                      >
                        Enable Rule in Demo Scanner
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* 6 & 7: Similar Creatives Found & Flagging */}
              <div className="similar-box">
                <div className="similar-header">
                  <div>
                    <h3>
                      Similar Creatives Found ({similarMatches.length}) • Flagged
                      from This Case ({selectedCase.flaggedCreativeIds.length})
                    </h3>
                    <p className="muted-xs">
                      Matches active demo creatives sharing the same risk vector
                      ({selectedCase.mediaType}, {selectedCase.causeCategory},
                      or promotional pattern).
                    </p>
                  </div>
                  <div className="header-actions">
                    <button
                      className="btn btn-secondary"
                      onClick={() => setSearchedCaseId(selectedCase.id)}
                    >
                      <Search size={14} />
                      Refresh Match Search
                    </button>
                    <button
                      className="btn btn-danger"
                      disabled={selectedSimilarIds.length === 0}
                      onClick={handleFlagSelected}
                    >
                      <Flag size={14} />
                      Flag {selectedSimilarIds.length} Matching Creative(s) for
                      Review
                    </button>
                  </div>
                </div>

                {similarMatches.length === 0 ? (
                  <div className="empty-inline">
                    No other creatives currently match this rejection pattern.
                  </div>
                ) : (
                  <div className="similar-list">
                    {similarMatches.map(({ creative, matchReason }) => {
                      const checked = selectedSimilarIds.includes(creative.id);
                      const alreadyFlagged = creative.flaggedForReview;
                      return (
                        <label key={creative.id} className="similar-row">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleSimilarId(creative.id)}
                          />
                          <div className="similar-main">
                            <div className="similar-top">
                              <span className="font-medium">
                                {creative.name}
                              </span>
                              <span
                                className={riskBadgeClass(
                                  creative.scanResult.riskLevel
                                )}
                              >
                                {creative.scanResult.riskScore}/100
                              </span>
                              <span className={statusBadgeClass(creative.status)}>
                                {statusLabel(creative.status)}
                              </span>
                              {alreadyFlagged && (
                                <span className="badge badge-critical">
                                  Flagged for Review
                                </span>
                              )}
                            </div>
                            <div className="muted-xs">
                              <strong>Match Reason:</strong> {matchReason}
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
