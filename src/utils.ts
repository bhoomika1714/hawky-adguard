import { CreativeStatus, RiskLevel } from './types';

export function formatInr(amount: number): string {
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  }
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2)} L`;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatTimeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function riskBadgeClass(level: RiskLevel): string {
  switch (level) {
    case 'Low':
      return 'badge badge-low';
    case 'Medium':
      return 'badge badge-medium';
    case 'High':
      return 'badge badge-high';
    case 'Critical':
      return 'badge badge-critical';
  }
}

export function statusLabel(status: CreativeStatus): string {
  switch (status) {
    case 'approved':
      return 'Approved';
    case 'rejected':
      return 'Rejected (Internal)';
    case 'awaiting_review':
      return 'Awaiting Review';
    case 'high_risk':
      return 'High-Risk Hold';
    case 'launched':
      return 'Launched (Simulated)';
    case 'meta_approved':
      return 'Meta Approved (Simulated)';
    case 'meta_rejected':
      return 'Meta Rejected (Simulated)';
  }
}

export function statusBadgeClass(status: CreativeStatus): string {
  switch (status) {
    case 'approved':
    case 'meta_approved':
      return 'status-pill status-approved';
    case 'rejected':
    case 'meta_rejected':
      return 'status-pill status-rejected';
    case 'awaiting_review':
      return 'status-pill status-review';
    case 'high_risk':
      return 'status-pill status-highrisk';
    case 'launched':
      return 'status-pill status-launched';
  }
}

export function uid(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}_${Date.now().toString(36).slice(-4)}`;
}
