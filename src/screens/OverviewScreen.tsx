import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileSearch,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { useHawky } from '../store';
import {
  formatInr,
  formatTimeAgo,
  riskBadgeClass,
  statusBadgeClass,
  statusLabel,
} from '../utils';

export const OverviewScreen: React.FC = () => {
  const {
    creatives,
    rejections,
    activities,
    setActiveScreen,
    openInScanner,
    openInIntelligence,
  } = useHawky();

  const totalScanned = creatives.length;
  const approvedCount = creatives.filter(
    (c) =>
      c.status === 'approved' ||
      c.status === 'launched' ||
      c.status === 'meta_approved'
  ).length;
  const rejectedCount = creatives.filter(
    (c) => c.status === 'rejected' || c.status === 'meta_rejected'
  ).length;
  const highRiskCount = creatives.filter(
    (c) =>
      c.status === 'high_risk' ||
      ((c.scanResult.riskLevel === 'High' ||
        c.scanResult.riskLevel === 'Critical') &&
        c.status !== 'rejected' &&
        c.status !== 'meta_rejected')
  ).length;
  const awaitingCount = creatives.filter(
    (c) => c.status === 'awaiting_review' || c.status === 'high_risk'
  ).length;

  const firstPassCount = creatives.filter((c) => c.firstPassApproved).length;
  const firstPassRate =
    totalScanned > 0 ? Math.round((firstPassCount / totalScanned) * 100) : 0;

  const totalProtectedSpend = creatives
    .filter((c) => c.status !== 'rejected' && c.status !== 'meta_rejected')
    .reduce((sum, c) => sum + c.monthlySpendShareInr, 0);

  const pendingReviews = creatives.filter(
    (c) =>
      c.status === 'awaiting_review' ||
      c.status === 'high_risk' ||
      c.flaggedForReview ||
      c.approvalInvalidated
  );

  return (
    <div className="screen-wrap">
      <div className="screen-header">
        <div>
          <h1 className="screen-title">Overview</h1>
          <p className="screen-subtitle">
            Pre-flight Meta Ads compliance monitor across regional gaming campaigns (
            {formatInr(totalProtectedSpend)} active monthly run-rate)
          </p>
        </div>
        <div className="header-actions">
          <button
            className="btn btn-primary"
            onClick={() => openInScanner(null)}
          >
            <FileSearch size={15} />
            Scan New Creative
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => setActiveScreen('approval')}
          >
            Review Queue ({awaitingCount})
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Creatives Scanned</div>
          <div className="kpi-value">{totalScanned}</div>
          <div className="kpi-meta">Across 5 Indian languages</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">Approved Creatives</div>
          <div className="kpi-value text-emerald">{approvedCount}</div>
          <div className="kpi-meta">
            {creatives.filter((c) => c.status === 'launched' || c.status === 'meta_approved').length}{' '}
            launched in monitoring
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">Rejected Creatives</div>
          <div className="kpi-value text-red">{rejectedCount}</div>
          <div className="kpi-meta">
            +{rejections.filter((r) => r.isHistorical).length} historical Meta cases
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">High-Risk Creatives</div>
          <div className="kpi-value text-orange">{highRiskCount}</div>
          <div className="kpi-meta">Held prior to launch</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">First-Pass Approval Rate</div>
          <div className="kpi-value">{firstPassRate}%</div>
          <div className="kpi-meta">
            {firstPassCount} of {totalScanned} cleared on v1
          </div>
        </div>
      </div>

      <div className="two-col-grid">
        {/* Recent Rejection Alerts */}
        <section className="card">
          <div className="card-header">
            <div className="card-title-row">
              <ShieldAlert size={16} className="text-red" />
              <h2>Recent Rejection Alerts</h2>
            </div>
            <button
              className="btn-link"
              onClick={() => setActiveScreen('intelligence')}
            >
              Rejection Intelligence <ArrowRight size={13} />
            </button>
          </div>
          <div className="list-stack">
            {rejections.slice(0, 4).map((rej) => (
              <div key={rej.id} className="alert-row">
                <div className="alert-row-main">
                  <div className="alert-row-top">
                    <span className="font-medium">{rej.creativeName}</span>
                    <span className="badge badge-critical">
                      {rej.metaRejectionReason}
                    </span>
                  </div>
                  <p className="muted-sm">{rej.identifiedMissedSignal}</p>
                  <div className="alert-row-meta">
                    <span>
                      Hawky Original: <strong>{rej.originalRiskScore}/100</strong> (
                      {rej.originalRiskLevel})
                    </span>
                    <span>•</span>
                    <span>Cause: {rej.causeCategory}</span>
                    <span>•</span>
                    <span>{formatTimeAgo(rej.createdAt)}</span>
                  </div>
                </div>
                <button
                  className="btn btn-sm btn-secondary"
                  onClick={() => openInIntelligence(rej.id)}
                >
                  Inspect
                </button>
              </div>
            ))}

            {creatives
              .filter((c) => c.status === 'rejected')
              .slice(0, 2)
              .map((cr) => (
                <div key={cr.id} className="alert-row">
                  <div className="alert-row-main">
                    <div className="alert-row-top">
                      <span className="font-medium">{cr.name}</span>
                      <span className="badge badge-high">Blocked Internally</span>
                    </div>
                    <p className="muted-sm">
                      {cr.scanResult.issues[0]?.title ||
                        'Blocked during internal compliance review'}
                    </p>
                    <div className="alert-row-meta">
                      <span>Score: {cr.scanResult.riskScore}/100</span>
                      <span>•</span>
                      <span>{cr.language}</span>
                      <span>•</span>
                      <span>{formatTimeAgo(cr.updatedAt)}</span>
                    </div>
                  </div>
                  <button
                    className="btn btn-sm btn-secondary"
                    onClick={() => openInScanner(cr.id)}
                  >
                    Fix Copy
                  </button>
                </div>
              ))}
          </div>
        </section>

        {/* Pending Reviews */}
        <section className="card">
          <div className="card-header">
            <div className="card-title-row">
              <Clock size={16} className="text-amber" />
              <h2>Pending Human Reviews ({pendingReviews.length})</h2>
            </div>
            <button
              className="btn-link"
              onClick={() => setActiveScreen('approval')}
            >
              Open Approval Center <ArrowRight size={13} />
            </button>
          </div>
          {pendingReviews.length === 0 ? (
            <div className="empty-inline">
              <CheckCircle2 size={18} className="text-emerald" />
              <span>All scanned creatives have been reviewed.</span>
            </div>
          ) : (
            <div className="list-stack">
              {pendingReviews.map((cr) => (
                <div key={cr.id} className="pending-row">
                  <div className="pending-row-main">
                    <div className="pending-row-top">
                      <span className="font-medium">{cr.name}</span>
                      <span className={riskBadgeClass(cr.scanResult.riskLevel)}>
                        {cr.scanResult.riskScore}/100 {cr.scanResult.riskLevel}
                      </span>
                    </div>
                    <div className="pending-row-sub">
                      <span className={statusBadgeClass(cr.status)}>
                        {statusLabel(cr.status)}
                      </span>
                      <span className="muted-xs">
                        {cr.language} • {cr.mediaType} • v{cr.version}
                      </span>
                      {cr.flaggedForReview && (
                        <span className="badge badge-critical">
                          Flagged by Intelligence
                        </span>
                      )}
                      {cr.approvalInvalidated && (
                        <span className="badge badge-high">
                          Approval Invalidated
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => setActiveScreen('approval')}
                  >
                    Review
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Recent Creative Activity */}
      <section className="card">
        <div className="card-header">
          <div className="card-title-row">
            <AlertTriangle size={16} />
            <h2>Recent Creative Activity</h2>
          </div>
          <span className="muted-xs">Live shared pipeline log</span>
        </div>
        <div className="activity-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Creative</th>
                <th>Event</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {activities.slice(0, 8).map((act) => (
                <tr key={act.id}>
                  <td className="muted-xs whitespace-nowrap">
                    {formatTimeAgo(act.timestamp)}
                  </td>
                  <td className="font-medium">{act.creativeName}</td>
                  <td>
                    <span className={`activity-dot dot-${act.tone}`} />
                    {act.action}
                  </td>
                  <td>
                    {act.creativeId ? (
                      <button
                        className="btn-link"
                        onClick={() => openInScanner(act.creativeId!)}
                      >
                        Open
                      </button>
                    ) : (
                      <button
                        className="btn-link"
                        onClick={() => setActiveScreen('intelligence')}
                      >
                        View
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
