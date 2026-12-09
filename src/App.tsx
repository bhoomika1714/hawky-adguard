import React from 'react';
import {
  Activity,
  BrainCircuit,
  CheckSquare,
  FileSearch,
  LayoutDashboard,
  RotateCcw,
  Shield,
} from 'lucide-react';
import { ApprovalScreen } from './screens/ApprovalScreen';
import { IntelligenceScreen } from './screens/IntelligenceScreen';
import { MonitoringScreen } from './screens/MonitoringScreen';
import { OverviewScreen } from './screens/OverviewScreen';
import { ScannerScreen } from './screens/ScannerScreen';
import { HawkyProvider, useHawky } from './store';
import { ScreenId } from './types';
import { formatInr } from './utils';

const NAV_ITEMS: { id: ScreenId; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={17} /> },
  { id: 'scanner', label: 'Creative Scanner', icon: <FileSearch size={17} /> },
  { id: 'approval', label: 'Approval Center', icon: <CheckSquare size={17} /> },
  { id: 'monitoring', label: 'Ad Monitoring', icon: <Activity size={17} /> },
  {
    id: 'intelligence',
    label: 'Rejection Intelligence',
    icon: <BrainCircuit size={17} />,
  },
];

const AppShell: React.FC = () => {
  const {
    activeScreen,
    setActiveScreen,
    creatives,
    rejections,
    openInScanner,
    resetDemoData,
  } = useHawky();

  const needsReviewCount = creatives.filter(
    (c) =>
      c.status === 'awaiting_review' ||
      c.status === 'high_risk' ||
      c.flaggedForReview ||
      c.approvalInvalidated
  ).length;

  const launchedCount = creatives.filter(
    (c) =>
      c.status === 'launched' ||
      c.status === 'meta_approved' ||
      c.status === 'meta_rejected'
  ).length;

  const pendingValidationCount = rejections.filter(
    (r) => r.validationStatus === 'pending_validation'
  ).length;

  const renderBadge = (id: ScreenId) => {
    if (id === 'approval' && needsReviewCount > 0) {
      return <span className="nav-badge">{needsReviewCount}</span>;
    }
    if (id === 'monitoring' && launchedCount > 0) {
      return <span className="nav-badge nav-badge-muted">{launchedCount}</span>;
    }
    if (id === 'intelligence' && pendingValidationCount > 0) {
      return (
        <span className="nav-badge nav-badge-warn">
          {pendingValidationCount}
        </span>
      );
    }
    return null;
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-block">
          <div className="brand-logo">
            <Shield size={20} />
          </div>
          <div>
            <div className="brand-name">HAWKY ADGUARD</div>
            <div className="brand-sub">Gaming Meta Compliance</div>
          </div>
        </div>

        <div className="account-chip">
          <div className="account-chip-label">Active Gaming Portfolio</div>
          <div className="account-chip-val">
            {formatInr(
              creatives
                .filter((c) => c.status !== 'rejected' && c.status !== 'meta_rejected')
                .reduce((sum, c) => sum + c.monthlySpendShareInr, 0)
            )}{' '}
            / mo Meta Spend
          </div>
          <div className="account-chip-sub">EN • HI • KN • TA • TE</div>
        </div>

        <nav className="nav-list" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activeScreen === item.id ? 'active' : ''}`}
              onClick={() => {
                if (item.id === 'scanner') {
                  openInScanner(null);
                } else {
                  setActiveScreen(item.id);
                }
              }}
            >
              <span className="nav-item-left">
                {item.icon}
                <span>{item.label}</span>
              </span>
              {renderBadge(item.id)}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="demo-mode-pill">Demo Mode • Local Persistence</div>
          <button
            className="btn-reset"
            onClick={() => {
              resetDemoData();
              setActiveScreen('overview');
            }}
          >
            <RotateCcw size={13} />
            Reset Demo Data
          </button>
        </div>
      </aside>

      <main className="workspace">
        {activeScreen === 'overview' && <OverviewScreen />}
        {activeScreen === 'scanner' && <ScannerScreen />}
        {activeScreen === 'approval' && <ApprovalScreen />}
        {activeScreen === 'monitoring' && <MonitoringScreen />}
        {activeScreen === 'intelligence' && <IntelligenceScreen />}
      </main>
    </div>
  );
};

export function App() {
  return (
    <HawkyProvider>
      <AppShell />
    </HawkyProvider>
  );
}

export default App;
