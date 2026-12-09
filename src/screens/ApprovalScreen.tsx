import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Lock,
  MessageSquarePlus,
  Rocket,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { CreativeThumbnail } from '../components/CreativeThumbnail';
import { useHawky } from '../store';
import { Creative } from '../types';
import {
  formatInr,
  formatTimeAgo,
  riskBadgeClass,
  statusBadgeClass,
  statusLabel,
} from '../utils';

type FilterTab = 'needs_review' | 'approved' | 'rejected' | 'launched' | 'all';

export const ApprovalScreen: React.FC = () => {
  const {
    creatives,
    reviewCreative,
    addComment,
    launchCreative,
    openInScanner,
    setActiveScreen,
  } = useHawky();

  const [filter, setFilter] = useState<FilterTab>('needs_review');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [banner, setBanner] = useState<{
    type: 'success' | 'error';
    text: string;
    showMonitoringLink?: boolean;
  } | null>(null);

  const isNeedsReview = (c: Creative) =>
    c.status === 'awaiting_review' ||
    c.status === 'high_risk' ||
    c.flaggedForReview ||
    c.approvalInvalidated;

  const filtered = creatives.filter((c) => {
    switch (filter) {
      case 'needs_review':
        return isNeedsReview(c);
      case 'approved':
        return c.status === 'approved' && !c.approvalInvalidated && !c.flaggedForReview;
      case 'rejected':
        return c.status === 'rejected' || c.status === 'meta_rejected';
      case 'launched':
        return (
          c.status === 'launched' ||
          c.status === 'meta_approved' ||
          c.status === 'meta_rejected'
        );
      case 'all':
        return true;
    }
  });

  useEffect(() => {
    if (filtered.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !filtered.some((c) => c.id === selectedId)) {
      setSelectedId(filtered[0].id);
    }
  }, [filter, creatives.length, selectedId]);

  const selected =
    filtered.find((c) => c.id === selectedId) ?? filtered[0] ?? null;

  const counts = {
    needs_review: creatives.filter(isNeedsReview).length,
    approved: creatives.filter(
      (c) => c.status === 'approved' && !c.approvalInvalidated && !c.flaggedForReview
    ).length,
    rejected: creatives.filter(
      (c) => c.status === 'rejected' || c.status === 'meta_rejected'
    ).length,
    launched: creatives.filter(
      (c) =>
        c.status === 'launched' ||
        c.status === 'meta_approved' ||
        c.status === 'meta_rejected'
    ).length,
    all: creatives.length,
  };

  const getLaunchBlockReason = (c: Creative): string | null => {
    if (c.scanResult.riskLevel === 'Critical') {
      return 'Launch blocked: Unresolved Critical risk issues detected. Edit copy and rescan first.';
    }
    if (c.approvalInvalidated) {
      return 'Launch blocked: Previous approval was invalidated after modification. Fresh approval required.';
    }
    if (c.flaggedForReview) {
      return 'Launch blocked: Flagged by Rejection Intelligence for human review.';
    }
    if (c.status !== 'approved') {
      return 'Launch blocked: Creative must be Approved by a reviewer before demo launch.';
    }
    return null;
  };

  const handleApprove = () => {
    if (!selected) return;
    reviewCreative(selected.id, 'approve', commentText);
    setCommentText('');
    setBanner({
      type: 'success',
      text: `"${selected.name}" (v${selected.version}) approved. You can now run Demo Launch from the Approved tab.`,
    });
    setFilter('approved');
    setSelectedId(selected.id);
  };

  const handleReject = () => {
    if (!selected) return;
    reviewCreative(selected.id, 'reject', commentText);
    setCommentText('');
    setBanner({
      type: 'error',
      text: `"${selected.name}" (v${selected.version}) marked Rejected internally.`,
    });
  };

  const handleAddComment = () => {
    if (!selected || !commentText.trim()) return;
    addComment(selected.id, commentText);
    setCommentText('');
    setBanner({ type: 'success', text: 'Reviewer comment added.' });
  };

  const handleLaunch = () => {
    if (!selected) return;
    const res = launchCreative(selected.id);
    if (!res.ok) {
      setBanner({ type: 'error', text: res.error || 'Launch blocked.' });
      return;
    }
    setBanner({
      type: 'success',
      text: `"${selected.name}" launched to Ad Monitoring (Simulated).`,
      showMonitoringLink: true,
    });
  };

  return (
    <div className="screen-wrap">
      <div className="screen-header">
        <div>
          <h1 className="screen-title">Approval Center</h1>
          <p className="screen-subtitle">
            Human compliance sign-off, version control, and pre-launch safety gate
          </p>
        </div>
        <div className="tabs-row">
          <button
            className={`tab-btn ${filter === 'needs_review' ? 'active' : ''}`}
            onClick={() => setFilter('needs_review')}
          >
            Awaiting Review ({counts.needs_review})
          </button>
          <button
            className={`tab-btn ${filter === 'approved' ? 'active' : ''}`}
            onClick={() => setFilter('approved')}
          >
            Approved & Launch-Ready ({counts.approved})
          </button>
          <button
            className={`tab-btn ${filter === 'rejected' ? 'active' : ''}`}
            onClick={() => setFilter('rejected')}
          >
            Rejected ({counts.rejected})
          </button>
          <button
            className={`tab-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({counts.all})
          </button>
        </div>
      </div>

      {banner && (
        <div
          className={
            banner.type === 'success' ? 'banner-success' : 'banner-error'
          }
        >
          {banner.type === 'success' ? (
            <CheckCircle2 size={16} />
          ) : (
            <AlertTriangle size={16} />
          )}
          <span className="flex-1">{banner.text}</span>
          {banner.showMonitoringLink && (
            <button
              className="btn btn-sm btn-primary"
              onClick={() => setActiveScreen('monitoring')}
            >
              Open Ad Monitoring →
            </button>
          )}
        </div>
      )}

      <div className="split-pane">
        {/* Left Queue List */}
        <div className="card queue-pane">
          <div className="card-header">
            <h2>Creatives ({filtered.length})</h2>
          </div>
          {filtered.length === 0 ? (
            <div className="empty-inline">
              No creatives in this view. Switch tabs or scan a new creative.
            </div>
          ) : (
            <div className="queue-list">
              {filtered.map((c) => (
                <button
                  key={c.id}
                  className={`queue-item ${
                    selected?.id === c.id ? 'selected' : ''
                  }`}
                  onClick={() => {
                    setSelectedId(c.id);
                    setBanner(null);
                  }}
                >
                  <div className="queue-item-top">
                    <span className="queue-item-title">{c.name}</span>
                    <span className="version-chip">v{c.version}</span>
                  </div>
                  <div className="queue-item-meta">
                    <span className={riskBadgeClass(c.scanResult.riskLevel)}>
                      {c.scanResult.riskScore}/100 {c.scanResult.riskLevel}
                    </span>
                    <span className={statusBadgeClass(c.status)}>
                      {statusLabel(c.status)}
                    </span>
                  </div>
                  <div className="queue-item-sub">
                    <span>
                      {c.language} • {c.mediaType}
                    </span>
                    {c.flaggedForReview && (
                      <span className="text-red font-medium">Flagged</span>
                    )}
                    {c.approvalInvalidated && (
                      <span className="text-orange font-medium">
                        Re-review Needed
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Review Detail */}
        <div className="card detail-pane">
          {!selected ? (
            <div className="empty-scan-box">
              <ShieldAlert size={28} className="muted-icon" />
              <h3>Select a creative to inspect</h3>
              <p className="muted-sm">
                Choose a creative from the queue to review scan findings, add
                comments, approve/reject, or run a demo launch.
              </p>
            </div>
          ) : (
            <div className="review-detail">
              <div className="review-header">
                <div>
                  <div className="review-title-row">
                    <h2>{selected.name}</h2>
                    <span className="version-chip">v{selected.version}</span>
                    <span className={statusBadgeClass(selected.status)}>
                      {statusLabel(selected.status)}
                    </span>
                  </div>
                  <div className="muted-xs">
                    {selected.gameName} • {selected.language} •{' '}
                    {selected.geography} • Est. spend:{' '}
                    {formatInr(selected.monthlySpendShareInr)}/mo
                  </div>
                </div>

                <button
                  className="btn btn-secondary"
                  onClick={() => openInScanner(selected.id)}
                >
                  <Edit3 size={14} />
                  Edit & Rescan Copy
                </button>
              </div>

              {selected.approvalInvalidated && (
                <div className="banner-warning">
                  <AlertTriangle size={16} />
                  <div>
                    <strong>Previous Approval Invalidated:</strong>{' '}
                    {selected.approvalInvalidatedReason ||
                      'Creative was modified after approval. Fresh review required.'}
                  </div>
                </div>
              )}

              {selected.flaggedForReview && (
                <div className="banner-error">
                  <ShieldAlert size={16} />
                  <div>
                    <strong>Flagged for Review:</strong>{' '}
                    {selected.flagReason}
                  </div>
                </div>
              )}

              <div className="review-body-grid">
                <div>
                  <CreativeThumbnail creative={selected} />
                  <div className="copy-box">
                    <div className="copy-field">
                      <span className="copy-label">Headline</span>
                      <div className="font-medium">{selected.headline}</div>
                    </div>
                    <div className="copy-field">
                      <span className="copy-label">Primary Text</span>
                      <div>{selected.primaryText}</div>
                    </div>
                    <div className="copy-field-row">
                      <div>
                        <span className="copy-label">CTA</span>
                        <div>{selected.cta}</div>
                      </div>
                      <div>
                        <span className="copy-label">Landing URL</span>
                        <div className="url-text">{selected.landingPageUrl}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="findings-col">
                  <div className="score-summary compact-score">
                    <div className="score-dial">
                      <div className="score-number">
                        {selected.scanResult.riskScore}
                      </div>
                      <div className="score-denom">/ 100</div>
                    </div>
                    <div>
                      <div className="score-top-row">
                        <span
                          className={riskBadgeClass(
                            selected.scanResult.riskLevel
                          )}
                        >
                          {selected.scanResult.riskLevel} Risk
                        </span>
                        <span className="confidence-pill">
                          Confidence: {selected.scanResult.confidencePct}%
                        </span>
                      </div>
                      <p className="muted-xs">
                        {selected.scanResult.uncertaintyNote}
                      </p>
                    </div>
                  </div>

                  <h3>
                    Scan Findings ({selected.scanResult.issues.length})
                  </h3>
                  {selected.scanResult.issues.length === 0 ? (
                    <div className="banner-success">
                      <CheckCircle2 size={15} />
                      <span>No policy triggers detected in latest scan.</span>
                    </div>
                  ) : (
                    <div className="issues-list">
                      {selected.scanResult.issues.map((iss) => (
                        <div key={iss.id} className="issue-card compact-issue">
                          <div className="issue-top">
                            <span className="font-semibold">{iss.title}</span>
                            <span className={riskBadgeClass(iss.severity)}>
                              {iss.severity}
                            </span>
                          </div>
                          <div className="issue-category">
                            {iss.policyCategory}
                          </div>
                          <p className="issue-explanation">{iss.explanation}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Reviewer Actions + Launch Gate */}
              <div className="review-actions-box">
                <div className="field">
                  <label>Reviewer Comment</label>
                  <div className="comment-input-row">
                    <input
                      type="text"
                      placeholder="Add compliance note, required fix, or approval reason..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                    />
                    <button
                      className="btn btn-secondary"
                      onClick={handleAddComment}
                      disabled={!commentText.trim()}
                    >
                      <MessageSquarePlus size={14} />
                      Add Note
                    </button>
                  </div>
                </div>

                <div className="decision-bar">
                  <div className="decision-left">
                    <button
                      className="btn btn-success"
                      onClick={handleApprove}
                      disabled={selected.scanResult.riskLevel === 'Critical'}
                      title={
                        selected.scanResult.riskLevel === 'Critical'
                          ? 'Cannot approve Critical risk creative — edit & rescan first'
                          : 'Approve creative for launch'
                      }
                    >
                      <CheckCircle2 size={15} />
                      Approve v{selected.version}
                    </button>
                    <button className="btn btn-danger" onClick={handleReject}>
                      <XCircle size={15} />
                      Reject
                    </button>
                  </div>

                  <div className="decision-right">
                    {(() => {
                      const blockReason = getLaunchBlockReason(selected);
                      return (
                        <button
                          className={`btn ${
                            blockReason ? 'btn-blocked' : 'btn-primary'
                          }`}
                          onClick={handleLaunch}
                        >
                          {blockReason ? (
                            <Lock size={15} />
                          ) : (
                            <Rocket size={15} />
                          )}
                          Demo Launch
                        </button>
                      );
                    })()}
                  </div>
                </div>

                {(() => {
                  const blockReason = getLaunchBlockReason(selected);
                  if (!blockReason) return null;
                  return (
                    <div className="launch-block-hint">
                      <Lock size={13} />
                      <span>{blockReason}</span>
                    </div>
                  );
                })()}
              </div>

              {/* Comment History */}
              <div className="comments-section">
                <h3>Review & Version History ({selected.comments.length})</h3>
                <div className="comments-list">
                  {selected.comments.map((cm) => (
                    <div key={cm.id} className="comment-item">
                      <div className="comment-top">
                        <strong>{cm.author}</strong>
                        {cm.action && (
                          <span className="badge badge-info">{cm.action}</span>
                        )}
                        <span className="muted-xs">
                          {formatTimeAgo(cm.timestamp)}
                        </span>
                      </div>
                      <div className="comment-text">{cm.text}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
