import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  Rocket,
  XCircle,
} from 'lucide-react';
import { useHawky } from '../store';
import { MetaRejectionReason } from '../types';
import {
  formatTimeAgo,
  riskBadgeClass,
  statusBadgeClass,
  statusLabel,
} from '../utils';

const REJECTION_REASONS: MetaRejectionReason[] = [
  'Misleading promotional claim',
  'Creative content issue',
  'Landing-page mismatch',
  'Targeting or age restriction',
  'Account-level issue',
  'Other',
];

export const MonitoringScreen: React.FC = () => {
  const {
    creatives,
    rejections,
    launchCreative,
    simulateMetaOutcome,
    openInIntelligence,
    setActiveScreen,
  } = useHawky();

  const monitoredCreatives = creatives.filter(
    (c) =>
      c.status === 'launched' ||
      c.status === 'meta_approved' ||
      c.status === 'meta_rejected'
  );

  const readyToLaunch = creatives.filter(
    (c) => c.status === 'approved' && !c.approvalInvalidated && !c.flaggedForReview
  );

  const [simTargetId, setSimTargetId] = useState<string | null>(null);
  const [simOutcome, setSimOutcome] = useState<'Meta Approved' | 'Meta Rejected'>(
    'Meta Rejected'
  );
  const [simReason, setSimReason] = useState<MetaRejectionReason>(
    'Misleading promotional claim'
  );
  const [simDetail, setSimDetail] = useState('');
  const [feedback, setFeedback] = useState<{
    text: string;
    rejectionCaseId?: string | null;
  } | null>(null);

  const openModalFor = (id: string) => {
    setSimTargetId(id);
    setSimOutcome('Meta Rejected');
    setSimReason('Misleading promotional claim');
    setSimDetail('');
  };

  const handleSimulateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!simTargetId) return;
    const caseId = simulateMetaOutcome(
      simTargetId,
      simOutcome,
      simReason,
      simDetail
    );
    const target = creatives.find((c) => c.id === simTargetId);
    setSimTargetId(null);
    setFeedback({
      text:
        simOutcome === 'Meta Approved'
          ? `Simulated Meta Outcome recorded: "${target?.name}" marked Meta Approved.`
          : `Simulated Meta Outcome recorded: "${target?.name}" marked Meta Rejected (${simReason}). Rejection Intelligence case generated.`,
      rejectionCaseId: caseId,
    });
  };

  const simTarget = simTargetId
    ? creatives.find((c) => c.id === simTargetId) ?? null
    : null;

  return (
    <div className="screen-wrap">
      <div className="screen-header">
        <div>
          <h1 className="screen-title">Ad Monitoring</h1>
          <p className="screen-subtitle">
            Track launched creatives and record simulated Meta delivery outcomes
          </p>
        </div>
        <button
          className="btn btn-secondary"
          onClick={() => setActiveScreen('approval')}
        >
          Approval Center ({readyToLaunch.length} Launch-Ready)
        </button>
      </div>

      {/* Explicit Simulated Outcome Notice */}
      <div className="demo-notice-bar">
        <FlaskConical size={16} />
        <div>
          <strong>Simulated Meta Outcomes</strong> — This MVP does not connect
          to a live Meta Marketing API. Use{' '}
          <strong>Simulate Meta Outcome</strong> to test how Hawky captures
          post-launch Meta approvals and rejections and feeds them into Rejection
          Intelligence.
        </div>
      </div>

      {feedback && (
        <div
          className={
            feedback.rejectionCaseId ? 'banner-warning' : 'banner-success'
          }
        >
          {feedback.rejectionCaseId ? (
            <AlertTriangle size={16} />
          ) : (
            <CheckCircle2 size={16} />
          )}
          <span className="flex-1">{feedback.text}</span>
          {feedback.rejectionCaseId && (
            <button
              className="btn btn-sm btn-primary"
              onClick={() => openInIntelligence(feedback.rejectionCaseId!)}
            >
              Analyze in Rejection Intelligence →
            </button>
          )}
        </div>
      )}

      {/* Launched Creatives Table */}
      <section className="card">
        <div className="card-header">
          <div className="card-title-row">
            <Activity size={16} />
            <h2>Launched Creatives ({monitoredCreatives.length})</h2>
          </div>
          <span className="badge badge-info">Simulated Environment</span>
        </div>

        {monitoredCreatives.length === 0 ? (
          <div className="empty-scan-box">
            <Rocket size={28} className="muted-icon" />
            <h3>No launched creatives yet</h3>
            <p className="muted-sm">
              Approve a creative and click <strong>Demo Launch</strong> in
              Approval Center — or quick-launch an already approved creative
              below.
            </p>
            {readyToLaunch.length > 0 && (
              <div className="quick-launch-row">
                {readyToLaunch.slice(0, 2).map((c) => (
                  <button
                    key={c.id}
                    className="btn btn-sm btn-primary"
                    onClick={() => {
                      launchCreative(c.id);
                      setFeedback({
                        text: `Demo Launched "${c.name}" to Ad Monitoring.`,
                      });
                    }}
                  >
                    <Rocket size={13} />
                    Quick Demo Launch: {c.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="activity-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Creative</th>
                  <th>Language / Media</th>
                  <th>Hawky Score</th>
                  <th>Status</th>
                  <th>Simulated Meta Outcome</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {monitoredCreatives.map((c) => {
                  const linkedRejection = rejections.find(
                    (r) => r.creativeId === c.id
                  );
                  return (
                    <tr key={c.id}>
                      <td>
                        <div className="font-medium">{c.name}</div>
                        <div className="muted-xs">
                          v{c.version} • {c.gameName}
                        </div>
                      </td>
                      <td>
                        <div>{c.language}</div>
                        <div className="muted-xs">{c.mediaType}</div>
                      </td>
                      <td>
                        <span className={riskBadgeClass(c.scanResult.riskLevel)}>
                          {c.scanResult.riskScore}/100 {c.scanResult.riskLevel}
                        </span>
                      </td>
                      <td>
                        <span className={statusBadgeClass(c.status)}>
                          {statusLabel(c.status)}
                        </span>
                      </td>
                      <td>
                        {c.metaOutcome ? (
                          <div>
                            <div className="font-medium">
                              {c.metaOutcome.status}{' '}
                              <span className="muted-xs">(Simulated)</span>
                            </div>
                            {c.metaOutcome.reason && (
                              <div className="muted-xs text-red">
                                {c.metaOutcome.reason}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="muted-xs">
                            Awaiting simulated outcome
                          </span>
                        )}
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            className="btn btn-sm btn-secondary"
                            onClick={() => openModalFor(c.id)}
                          >
                            Simulate Meta Outcome
                          </button>
                          {c.status === 'meta_rejected' && linkedRejection && (
                            <button
                              className="btn btn-sm btn-primary"
                              onClick={() =>
                                openInIntelligence(linkedRejection.id)
                              }
                            >
                              Analyze <ArrowRight size={12} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Historical Simulated Meta Rejections Reference */}
      <section className="card">
        <div className="card-header">
          <div className="card-title-row">
            <XCircle size={16} className="text-red" />
            <h2>
              Historical Meta Rejection Log (
              {rejections.filter((r) => r.isHistorical).length})
            </h2>
          </div>
          <button
            className="btn-link"
            onClick={() => setActiveScreen('intelligence')}
          >
            Open Rejection Intelligence <ArrowRight size={13} />
          </button>
        </div>
        <div className="activity-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Historical Creative</th>
                <th>Language / Media</th>
                <th>Hawky Original</th>
                <th>Meta Rejection Reason (Simulated)</th>
                <th>Recorded</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rejections
                .filter((r) => r.isHistorical)
                .map((r) => (
                  <tr key={r.id}>
                    <td className="font-medium">{r.creativeName}</td>
                    <td>
                      {r.language} • {r.mediaType}
                    </td>
                    <td>
                      <span className={riskBadgeClass(r.originalRiskLevel)}>
                        {r.originalRiskScore}/100 {r.originalRiskLevel}
                      </span>
                    </td>
                    <td className="text-red font-medium">
                      {r.metaRejectionReason}
                    </td>
                    <td className="muted-xs">{formatTimeAgo(r.createdAt)}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-secondary"
                        onClick={() => openInIntelligence(r.id)}
                      >
                        Inspect Case
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Simulate Meta Outcome Modal */}
      {simTarget && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>Simulate Meta Outcome</h2>
              <span className="badge badge-info">Simulated Demo</span>
            </div>
            <p className="muted-sm">
              Creative: <strong>{simTarget.name}</strong> (Hawky score:{' '}
              {simTarget.scanResult.riskScore}/100)
            </p>

            <form onSubmit={handleSimulateSubmit} className="form-grid">
              <div className="field">
                <label>Meta Delivery Outcome</label>
                <div className="radio-row">
                  <label className="radio-card">
                    <input
                      type="radio"
                      name="outcome"
                      checked={simOutcome === 'Meta Approved'}
                      onChange={() => setSimOutcome('Meta Approved')}
                    />
                    <span>Meta Approved</span>
                  </label>
                  <label className="radio-card">
                    <input
                      type="radio"
                      name="outcome"
                      checked={simOutcome === 'Meta Rejected'}
                      onChange={() => setSimOutcome('Meta Rejected')}
                    />
                    <span>Meta Rejected</span>
                  </label>
                </div>
              </div>

              {simOutcome === 'Meta Rejected' && (
                <>
                  <div className="field">
                    <label>Meta Rejection Reason</label>
                    <select
                      value={simReason}
                      onChange={(e) =>
                        setSimReason(e.target.value as MetaRejectionReason)
                      }
                    >
                      {REJECTION_REASONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label>
                      Rejection Context / Details{' '}
                      <span className="muted-xs">(Optional)</span>
                    </label>
                    <textarea
                      rows={2}
                      placeholder="e.g., Video voiceover promised guaranteed ₹10,000 payout, or landing page showed paid entry..."
                      value={simDetail}
                      onChange={(e) => setSimDetail(e.target.value)}
                    />
                  </div>
                </>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setSimTargetId(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Simulated Outcome
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
