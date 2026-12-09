import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileSearch,
  Info,
  RotateCcw,
  Save,
  ShieldAlert,
  Sparkles,
  Upload,
} from 'lucide-react';
import { CreativeThumbnail } from '../components/CreativeThumbnail';
import { buildCleanSuggestedCopy, runDemoScan } from '../scanner';
import { useHawky } from '../store';
import { Language, MediaType, ScanResult } from '../types';
import { riskBadgeClass } from '../utils';

const LANGUAGES: Language[] = ['English', 'Hindi', 'Kannada', 'Tamil', 'Telugu'];
const CTAS = [
  'Play Now',
  'Download',
  'Install Now',
  'Claim Bonus',
  'Sign Up',
  'Learn More',
];
const GEOGRAPHIES = [
  'Pan-India (18+, excl. restricted states)',
  'Maharashtra, Rajasthan, MP, UP (18+)',
  'Karnataka (18+)',
  'Tamil Nadu & Puducherry (18+)',
  'Telangana & Andhra Pradesh (18+)',
  'Delhi NCR & Haryana (18+)',
];

export const ScannerScreen: React.FC = () => {
  const {
    creatives,
    scannerEditId,
    scannerConfig,
    openInScanner,
    saveScannedCreative,
    setActiveScreen,
  } = useHawky();

  const editingCreative = scannerEditId
    ? creatives.find((c) => c.id === scannerEditId) ?? null
    : null;

  const [name, setName] = useState('');
  const [gameName, setGameName] = useState('');
  const [mediaType, setMediaType] = useState<MediaType>('Image');
  const [mediaName, setMediaName] = useState('creative_upload.png');
  const [mediaUrl, setMediaUrl] = useState<string | undefined>(undefined);
  const [headline, setHeadline] = useState('');
  const [primaryText, setPrimaryText] = useState('');
  const [cta, setCta] = useState('Play Now');
  const [landingPageUrl, setLandingPageUrl] = useState('https://');
  const [language, setLanguage] = useState<Language>('English');
  const [geography, setGeography] = useState(GEOGRAPHIES[0]);
  const [spokenTranscriptNote, setSpokenTranscriptNote] = useState('');

  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [formError, setFormError] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [hasUnsavedScan, setHasUnsavedScan] = useState(false);

  useEffect(() => {
    if (editingCreative) {
      setName(editingCreative.name);
      setGameName(editingCreative.gameName);
      setMediaType(editingCreative.mediaType);
      setMediaName(editingCreative.mediaName);
      setMediaUrl(editingCreative.mediaUrl);
      setHeadline(editingCreative.headline);
      setPrimaryText(editingCreative.primaryText);
      setCta(editingCreative.cta);
      setLandingPageUrl(editingCreative.landingPageUrl);
      setLanguage(editingCreative.language);
      setGeography(editingCreative.geography);
      setSpokenTranscriptNote('');
      setScanResult(editingCreative.scanResult);
      setFormError('');
      setFeedbackMsg('');
      setHasUnsavedScan(false);
    } else {
      resetBlankForm();
    }
  }, [scannerEditId]);

  const resetBlankForm = () => {
    setName('');
    setGameName('');
    setMediaType('Image');
    setMediaName('new_creative.png');
    setMediaUrl(undefined);
    setHeadline('');
    setPrimaryText('');
    setCta('Play Now');
    setLandingPageUrl('https://');
    setLanguage('English');
    setGeography(GEOGRAPHIES[0]);
    setSpokenTranscriptNote('');
    setScanResult(null);
    setFormError('');
    setFeedbackMsg('');
    setHasUnsavedScan(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVideo = file.type.startsWith('video/');
    setMediaType(isVideo ? 'Video' : 'Image');
    setMediaName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setMediaUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    setFeedbackMsg(`Loaded ${isVideo ? 'video' : 'image'} file: ${file.name}`);
  };

  const loadRiskyPreset = () => {
    openInScanner(null);
    setName('Rummy Blitz — High-Risk Draft');
    setGameName('Rummy Blitz');
    setMediaType('Video');
    setMediaName('rummy_blitz_promo_hi.mp4');
    setMediaUrl(undefined);
    setHeadline('EARN ₹25,000 DAILY — 100% GUARANTEED WIN!');
    setPrimaryText(
      'No deposit required! Free ₹5,000 cash into UPI in 30 seconds. Only 1% can lose — hurry up, last chance today!'
    );
    setCta('Claim Bonus');
    setLandingPageUrl('http://bit.ly/rummy-blitz-apk');
    setLanguage('Hindi');
    setGeography(GEOGRAPHIES[1]);
    setSpokenTranscriptNote('');
    setScanResult(null);
    setFormError('');
    setFeedbackMsg('Loaded sample risky creative. Click "Scan Creative" to analyze.');
  };

  const validateForm = (): boolean => {
    if (!headline.trim()) {
      setFormError('Ad headline is required.');
      return false;
    }
    if (!primaryText.trim()) {
      setFormError('Primary ad text is required.');
      return false;
    }
    const url = landingPageUrl.trim();
    if (!url || !/^https?:\/\/.+\..+/i.test(url)) {
      setFormError(
        'Enter a valid landing-page URL starting with https:// or http:// (e.g., https://play.example.in).'
      );
      return false;
    }
    setFormError('');
    return true;
  };

  const handleScan = () => {
    if (!validateForm()) return;
    const result = runDemoScan(
      {
        headline,
        primaryText,
        cta,
        landingPageUrl,
        language,
        geography,
        mediaType,
        mediaName,
        spokenTranscriptNote,
      },
      scannerConfig
    );
    setScanResult(result);
    setHasUnsavedScan(true);
    setFeedbackMsg(
      editingCreative
        ? 'Rescan completed. Save to update creative version in Approval Center.'
        : 'Scan completed. Save creative to send it to Approval Center.'
    );
  };

  const handleApplySuggestedFix = () => {
    const clean = buildCleanSuggestedCopy({
      headline,
      primaryText,
      landingPageUrl,
      gameName: gameName || 'Hawky Arena',
    });
    setHeadline(clean.headline);
    setPrimaryText(clean.primaryText);
    setLandingPageUrl(clean.landingPageUrl);
    setCta(clean.cta);
    if (mediaType === 'Video') {
      setSpokenTranscriptNote('Verified clean voiceover: skill tournament invitation, 18+ T&Cs.');
    }
    setFeedbackMsg(
      'Applied compliant copy suggestions. Click "Rescan Creative" to verify the updated risk score.'
    );
  };

  const handleSave = () => {
    if (!validateForm()) return;
    const result =
      scanResult ??
      runDemoScan(
        {
          headline,
          primaryText,
          cta,
          landingPageUrl,
          language,
          geography,
          mediaType,
          mediaName,
          spokenTranscriptNote,
        },
        scannerConfig
      );
    setScanResult(result);

    const saved = saveScannedCreative({
      id: editingCreative?.id,
      name: name.trim() || `${gameName || 'Gaming Ad'} — ${language}`,
      gameName: gameName.trim() || 'Gaming Campaign',
      mediaType,
      mediaName,
      mediaUrl,
      headline,
      primaryText,
      cta,
      landingPageUrl,
      language,
      geography,
      spokenTranscriptNote,
      scanResult: result,
    });
    setHasUnsavedScan(false);
    setFeedbackMsg(
      editingCreative
        ? `Saved as v${saved.version}. Sent to Approval Center (prior approval invalidated if any).`
        : `Saved "${saved.name}" (v1) to Approval Center.`
    );
  };

  return (
    <div className="screen-wrap">
      <div className="screen-header">
        <div>
          <h1 className="screen-title">
            Creative Scanner{' '}
            {editingCreative && (
              <span className="version-chip">
                Editing {editingCreative.name} (v{editingCreative.version})
              </span>
            )}
          </h1>
          <p className="screen-subtitle">
            Pre-submission risk check for ad copy, video metadata, and landing-page compliance
          </p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={loadRiskyPreset}>
            <Sparkles size={14} />
            Load Risky Sample
          </button>
          {editingCreative && (
            <button
              className="btn btn-secondary"
              onClick={() => openInScanner(null)}
            >
              <RotateCcw size={14} />
              New Blank Scan
            </button>
          )}
        </div>
      </div>

      {/* Honest Demo Disclaimer + Active Learned Rules */}
      <div className="demo-notice-bar">
        <Info size={16} />
        <div>
          <strong>Rule-Based Demo Scanner</strong> — No external AI credentials
          configured. Uses transparent deterministic heuristics across English,
          Hindi, Kannada, Tamil, and Telugu. <em>Never guarantees Meta approval or moderation bypass.</em>
        </div>
        <div className="learned-pills">
          {scannerConfig.audioCheckEnabled && (
            <span className="badge badge-info">Rule Active: Video Audio Check</span>
          )}
          {scannerConfig.landingPageParityEnabled && (
            <span className="badge badge-info">Rule Active: LP Offer Parity</span>
          )}
          {scannerConfig.strictCashQualifierEnabled && (
            <span className="badge badge-info">Rule Active: Cash T&C Qualifier</span>
          )}
        </div>
      </div>

      <div className="scanner-grid">
        {/* Left: Input Form */}
        <section className="card">
          <div className="card-header">
            <h2>1. Creative & Ad Details</h2>
            {editingCreative && (
              <select
                className="input-select-sm"
                value={editingCreative.id}
                onChange={(e) => openInScanner(e.target.value || null)}
              >
                {creatives.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (v{c.version})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="form-grid">
            <div className="form-row-2">
              <div className="field">
                <label>Creative Name</label>
                <input
                  type="text"
                  placeholder="e.g., Rummy Diwali Mega Push"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="field">
                <label>Game Title</label>
                <input
                  type="text"
                  placeholder="e.g., Cricket Premier 11"
                  value={gameName}
                  onChange={(e) => setGameName(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label>Upload Creative Asset (Image or Video)</label>
              <div className="upload-box">
                <label className="upload-trigger">
                  <Upload size={15} />
                  <span>Choose Image / Video</span>
                  <input
                    type="file"
                    accept="image/*,video/*"
                    onChange={handleFileUpload}
                    hidden
                  />
                </label>
                <span className="muted-xs">{mediaName}</span>
                <select
                  className="input-select-sm"
                  value={mediaType}
                  onChange={(e) => setMediaType(e.target.value as MediaType)}
                >
                  <option value="Image">Image</option>
                  <option value="Video">Video</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label>Ad Headline *</label>
              <input
                type="text"
                placeholder="Enter primary headline shown below creative"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
              />
            </div>

            <div className="field">
              <label>Primary Ad Text *</label>
              <textarea
                rows={3}
                placeholder="Enter ad body copy in English, Hindi, Kannada, Tamil, or Telugu..."
                value={primaryText}
                onChange={(e) => setPrimaryText(e.target.value)}
              />
            </div>

            <div className="form-row-2">
              <div className="field">
                <label>Call-to-Action (CTA)</label>
                <select value={cta} onChange={(e) => setCta(e.target.value)}>
                  {CTAS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Language</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as Language)}
                >
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row-2">
              <div className="field">
                <label>Landing-Page URL *</label>
                <input
                  type="url"
                  placeholder="https://play.yourgame.in/tournaments"
                  value={landingPageUrl}
                  onChange={(e) => setLandingPageUrl(e.target.value)}
                />
              </div>
              <div className="field">
                <label>Target Geography</label>
                <select
                  value={geography}
                  onChange={(e) => setGeography(e.target.value)}
                >
                  {GEOGRAPHIES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {mediaType === 'Video' && (
              <div className="field">
                <label>
                  Video Spoken Audio / Voiceover Note{' '}
                  <span className="muted-xs">(Optional — checks spoken claims)</span>
                </label>
                <input
                  type="text"
                  placeholder="Paste voiceover script or spoken claim summary if available..."
                  value={spokenTranscriptNote}
                  onChange={(e) => setSpokenTranscriptNote(e.target.value)}
                />
              </div>
            )}

            {formError && (
              <div className="banner-error">
                <AlertCircle size={15} />
                <span>{formError}</span>
              </div>
            )}

            {feedbackMsg && (
              <div className="banner-info">
                <CheckCircle2 size={15} />
                <span>{feedbackMsg}</span>
              </div>
            )}

            <div className="form-actions">
              <button className="btn btn-primary" onClick={handleScan}>
                <FileSearch size={15} />
                {scanResult ? 'Rescan Creative' : 'Scan Creative'}
              </button>

              <button
                className="btn btn-success"
                onClick={handleSave}
                disabled={!headline.trim() || !primaryText.trim()}
              >
                <Save size={15} />
                {editingCreative
                  ? `Save Revision (v${editingCreative.version + 1})`
                  : 'Save to Approval Center'}
              </button>

              {editingCreative && !hasUnsavedScan && (
                <button
                  className="btn btn-secondary"
                  onClick={() => setActiveScreen('approval')}
                >
                  Go to Approval Center →
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Right: Scan Findings & Preview */}
        <section className="card">
          <div className="card-header">
            <h2>2. Risk Assessment & Remediation</h2>
            {scanResult && (
              <span className={riskBadgeClass(scanResult.riskLevel)}>
                {scanResult.riskLevel} Risk
              </span>
            )}
          </div>

          <div className="preview-strip">
            <CreativeThumbnail
              creative={{
                mediaType,
                mediaUrl,
                language,
                headline: headline || 'Ad Preview',
                thumbnailSpec: editingCreative?.thumbnailSpec ?? {
                  badge: language.toUpperCase(),
                  gameTitle: gameName || 'Gaming Creative',
                  accentColor: '#3b82f6',
                  bgGradient: 'linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%)',
                  subtitle: `${mediaType} • ${cta}`,
                },
              }}
              compact
            />
            <div className="preview-copy">
              <div className="preview-headline">
                {headline || 'Headline preview appears here'}
              </div>
              <div className="preview-body">
                {primaryText || 'Primary ad copy preview appears here...'}
              </div>
              <div className="preview-footer">
                <span className="muted-xs">{landingPageUrl}</span>
                <span className="cta-chip">{cta}</span>
              </div>
            </div>
          </div>

          {!scanResult ? (
            <div className="empty-scan-box">
              <ShieldAlert size={28} className="muted-icon" />
              <h3>Ready to Scan</h3>
              <p className="muted-sm">
                Upload an asset or enter ad copy, then click{' '}
                <strong>Scan Creative</strong> to inspect risk score, policy
                triggers, and suggested corrections.
              </p>
            </div>
          ) : (
            <div className="scan-results">
              {/* Score Header */}
              <div className="score-summary">
                <div className="score-dial">
                  <div className="score-number">{scanResult.riskScore}</div>
                  <div className="score-denom">/ 100</div>
                </div>
                <div className="score-details">
                  <div className="score-top-row">
                    <span className={riskBadgeClass(scanResult.riskLevel)}>
                      {scanResult.riskLevel} Risk
                    </span>
                    <span className="confidence-pill">
                      Confidence: {scanResult.confidencePct}%
                    </span>
                  </div>
                  <p className="muted-xs">{scanResult.uncertaintyNote}</p>
                </div>
              </div>

              {/* Issues List */}
              {scanResult.issues.length === 0 ? (
                <div className="banner-success">
                  <CheckCircle2 size={16} />
                  <div>
                    <strong>No policy triggers detected in rule-based scan.</strong>
                    <div className="muted-xs">
                      Submit to Approval Center for final human compliance check
                      before launching.
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="issues-header">
                    <h3>Detected Issues ({scanResult.issues.length})</h3>
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={handleApplySuggestedFix}
                    >
                      <Sparkles size={13} />
                      Apply Suggested Clean Copy
                    </button>
                  </div>

                  <div className="issues-list">
                    {scanResult.issues.map((issue) => (
                      <div key={issue.id} className="issue-card">
                        <div className="issue-top">
                          <span className="font-semibold">{issue.title}</span>
                          <span className={riskBadgeClass(issue.severity)}>
                            {issue.severity}
                          </span>
                        </div>
                        <div className="issue-category">
                          Policy: <strong>{issue.policyCategory}</strong>
                          {issue.matchedPhrase && (
                            <span className="matched-phrase">
                              Matched: "{issue.matchedPhrase}"
                            </span>
                          )}
                        </div>
                        <p className="issue-explanation">{issue.explanation}</p>
                        <div className="issue-fix">
                          <strong>Suggested Correction:</strong>{' '}
                          {issue.suggestedCorrection}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
