import {
  Creative,
  DetectedIssue,
  Language,
  MediaType,
  MetaRejectionReason,
  RejectionCase,
  RiskLevel,
  RootCauseCategory,
  ScannerConfig,
  ScanResult,
} from './types';
import { uid } from './utils';

export interface ScanInput {
  headline: string;
  primaryText: string;
  cta: string;
  landingPageUrl: string;
  language: Language;
  geography: string;
  mediaType: MediaType;
  mediaName: string;
  spokenTranscriptNote?: string;
}

interface RulePattern {
  id: string;
  regex: RegExp;
  points: number;
  severity: RiskLevel;
  title: string;
  policyCategory: string;
  explanation: string;
  suggestedCorrection: string;
}

const EARNING_CLAIM_PATTERNS: RulePattern[] = [
  {
    id: 'guaranteed-income',
    regex:
      /(100%\s*win|guaranteed\s*(win|cash|income|earning|payout|return)|risk[-\s]?free|zero\s*loss|never\s*lose|daily\s*income|earn\s*₹?\s*\d[\d,]*|crorepati|lakhs?\s*(daily|per\s*day|every\s*day)|पक्का\s*जीत|गारंटीड|रोज़\s*कमाएं|रोज़ाना\s*₹|ಖಚಿತ\s*ಗೆಲುವು|ದೈನಂದಿನ\s*ಆದಾಯ|தினமும்\s*சம்பாதிக்க|நிச்சய\s*வெற்றி|రోజూ\s*గెలవండి|ఖచ్చితమైన\s*ఆదాయం)/i,
    points: 46,
    severity: 'Critical',
    title: 'Misleading earning or guaranteed-win claim',
    policyCategory: 'Unrealistic Financial & Earning Claims',
    explanation:
      'Ad copy implies guaranteed cash returns, risk-free play, or predictable daily income from gameplay. Meta frequently rejects gaming ads that present skill or chance games as reliable income sources.',
    suggestedCorrection:
      'Replace income or guaranteed-win language with skill-based competition framing (e.g., "Compete in skill-based tournaments with transparent prize pools. 18+ only; skill & T&Cs apply.").',
  },
  {
    id: 'instant-cash-withdrawal',
    regex:
      /(instant\s*(cash|payout|withdrawal)|withdraw\s*in\s*\d+\s*(sec|second|min)|cash\s*into\s*upi\s*instantly|तुरंत\s*कैश|त्वरित\s*निकासी|உடனடி\s*பணம்|తక్షణ\s*క్యాష్)/i,
    points: 26,
    severity: 'High',
    title: 'Exaggerated instant payout claim',
    policyCategory: 'Real-Money Gaming & Financial Promises',
    explanation:
      'Promising instant cash withdrawals without noting KYC, verification, or processing conditions often triggers Meta policy enforcement for misleading financial claims.',
    suggestedCorrection:
      'State standard withdrawal terms clearly (e.g., "Verified UPI & bank withdrawals after KYC completion. Standard processing applies.").',
  },
];

const PROMO_PROMISE_PATTERNS: RulePattern[] = [
  {
    id: 'unqualified-bonus',
    regex:
      /(free\s*₹\s*\d[\d,]*|no\s*deposit\s*required|unlimited\s*(bonus|cash|coins)|double\s*your\s*money|100%\s*cashback\s*guaranteed|मुफ्त\s*₹|बिना\s*डिपॉजिट|ಉಚಿತ\s*ಕ್ಯಾಶ್|இலவச\s*போனஸ்|ఉచిత\s*క్యాష్)/i,
    points: 34,
    severity: 'High',
    title: 'Unqualified promotional bonus promise',
    policyCategory: 'Misleading Promotional Promises',
    explanation:
      'Promotes high-value free cash, "no deposit" rewards, or guaranteed cashback without stating bonus credits, wagering rules, or eligibility caps.',
    suggestedCorrection:
      'Specify that welcome rewards are bonus credits subject to terms (e.g., "New players receive up to ₹500 in tournament bonus credits. Deposit & T&Cs apply.").',
  },
  {
    id: 'urgency-bait',
    regex:
      /(only\s*today|last\s*chance|expires\s*in\s*\d+|act\s*now\s*before|hurry\s*up|limited\s*to\s*first\s*10)/i,
    points: 14,
    severity: 'Medium',
    title: 'Artificial urgency / pressure phrasing',
    policyCategory: 'Low-Quality or Misleading Ad Attributes',
    explanation:
      'Artificial countdowns or scarcity pressure paired with reward CTAs increase manual review scrutiny and rejection rates.',
    suggestedCorrection:
      'Use factual event dates or recurring tournament schedules instead of countdown pressure.',
  },
];

const DECEPTIVE_GAMEPLAY_PATTERNS: RulePattern[] = [
  {
    id: 'fake-gameplay-tropes',
    regex:
      /(only\s*\d+%\s*can\s*(pass|beat|solve)|impossible\s*level|brain\s*age\s*\d+|win\s*(an?\s*)?iphone|secret\s*(hack|cheat|glitch)|mod\s*apk|unlimited\s*coins\s*hack)/i,
    points: 38,
    severity: 'Critical',
    title: 'Deceptive gameplay or bait framing',
    policyCategory: 'Deceptive Gameplay & Misleading Functionality',
    explanation:
      'Uses classic deceptive-ad tropes ("only 1% can pass", prize bait like iPhone giveaways, or cheat/mod claims) that do not reflect actual in-game mechanics.',
    suggestedCorrection:
      'Show genuine in-game footage and describe real gameplay modes, match durations, and verifiable progression.',
  },
];

export function scoreToRiskLevel(score: number): RiskLevel {
  if (score >= 75) return 'Critical';
  if (score >= 50) return 'High';
  if (score >= 25) return 'Medium';
  return 'Low';
}

export function runDemoScan(
  input: ScanInput,
  config: ScannerConfig = {
    audioCheckEnabled: false,
    landingPageParityEnabled: false,
    strictCashQualifierEnabled: false,
  }
): ScanResult {
  const combinedText = `${input.headline} ${input.primaryText} ${input.cta} ${
    input.spokenTranscriptNote ?? ''
  }`.trim();

  const issues: DetectedIssue[] = [];
  let score = 8; // Base baseline review score for gaming ads in India

  const checkPatterns = (patterns: RulePattern[]) => {
    for (const p of patterns) {
      const match = combinedText.match(p.regex);
      if (match) {
        score += p.points;
        issues.push({
          id: uid('iss'),
          title: p.title,
          severity: p.severity,
          policyCategory: p.policyCategory,
          explanation: p.explanation,
          suggestedCorrection: p.suggestedCorrection,
          matchedPhrase: match[0],
        });
      }
    }
  };

  checkPatterns(EARNING_CLAIM_PATTERNS);
  checkPatterns(PROMO_PROMISE_PATTERNS);
  checkPatterns(DECEPTIVE_GAMEPLAY_PATTERNS);

  // Strict cash qualifier check (unlocked/recommended via Rejection Intelligence)
  if (config.strictCashQualifierEnabled) {
    const cashMatch = combinedText.match(/₹\s*\d[\d,]*\s*(welcome\s*cash|cash|bonus)/i);
    const hasQualifier = /(t&c|terms|bonus\s*credit|eligibility|18\+)/i.test(combinedText);
    if (cashMatch && !hasQualifier) {
      score += 24;
      issues.push({
        id: uid('iss'),
        title: 'Cash figure lacks eligibility & T&C qualifier',
        severity: 'High',
        policyCategory: 'Misleading Promotional Promises',
        explanation:
          'Learned rule (from historical Meta rejection): monetary promotional amounts without explicit bonus-credit and T&C qualifiers are frequently rejected.',
        suggestedCorrection:
          'Add "Bonus credits subject to T&Cs • 18+ only" directly in the primary text.',
        matchedPhrase: cashMatch[0],
      });
    }
  }

  // Landing-page mismatch checks
  const urlLower = input.landingPageUrl.trim().toLowerCase();
  if (!urlLower.startsWith('https://')) {
    score += 22;
    issues.push({
      id: uid('iss'),
      title: 'Insecure or non-HTTPS landing page URL',
      severity: 'High',
      policyCategory: 'Destination & Landing-Page Compliance',
      explanation:
        'Meta Ads requires reliable HTTPS destinations. HTTP or malformed URLs trigger automatic destination rejections.',
      suggestedCorrection: 'Use a verified HTTPS campaign landing page URL.',
      matchedPhrase: input.landingPageUrl,
    });
  }

  if (
    /(bit\.ly|tinyurl|redirect|generic-blog|survey|promo-expired|\.apk|unknown-offer)/i.test(
      urlLower
    )
  ) {
    score += 36;
    issues.push({
      id: uid('iss'),
      title: 'High-risk or mismatched landing-page destination',
      severity: 'Critical',
      policyCategory: 'Destination & Landing-Page Mismatch',
      explanation:
        'Destination URL points to a shortened link, direct APK download, blog, or mismatched path rather than an official app store or game tournament page matching the ad.',
      suggestedCorrection:
        'Link directly to an official Google Play / App Store listing or verified HTTPS game landing page matching the promoted offer.',
      matchedPhrase: input.landingPageUrl,
    });
  } else if (
    /(free|bonus|mega\s*league|tournament|cash)/i.test(combinedText) &&
    /(home|about|contact|checkout|pay-499)/i.test(urlLower)
  ) {
    score += 28;
    issues.push({
      id: uid('iss'),
      title: 'Offer-to-landing-page mismatch detected',
      severity: 'High',
      policyCategory: 'Destination & Landing-Page Mismatch',
      explanation:
        'Ad text advertises a specific bonus or tournament offer, but the landing URL path suggests a generic homepage or unrelated paid checkout.',
      suggestedCorrection:
        'Route traffic to a dedicated offer landing page whose headline and entry terms match the ad copy.',
      matchedPhrase: input.landingPageUrl,
    });
  } else if (
    config.landingPageParityEnabled &&
    /(bonus|₹|cash|league)/i.test(combinedText) &&
    !/(terms|tnc|offer|tournament|play|app|game|fantasy|rummy|ludo)/i.test(urlLower)
  ) {
    score += 18;
    issues.push({
      id: uid('iss'),
      title: 'Landing-page offer parity requires verification',
      severity: 'Medium',
      policyCategory: 'Destination & Landing-Page Mismatch',
      explanation:
        'Learned parity check: URL path does not explicitly reference the promoted offer or tournament terms.',
      suggestedCorrection:
        'Ensure destination page displays identical bonus amounts, entry fees, and T&Cs.',
    });
  }

  // CTA vs copy mismatch
  if (
    input.cta === 'Claim Bonus' &&
    !/(bonus|reward|welcome|starter|tournament)/i.test(combinedText)
  ) {
    score += 12;
    issues.push({
      id: uid('iss'),
      title: 'CTA does not match primary ad copy',
      severity: 'Medium',
      policyCategory: 'Misleading Call-to-Action',
      explanation:
        '"Claim Bonus" CTA is used without explaining the reward mechanics in the ad copy.',
      suggestedCorrection: 'Switch CTA to "Play Now" or "Download" unless bonus terms are stated.',
    });
  }

  // Excessive shouting / caps
  const upperLetters = (input.headline.match(/[A-Z]/g) || []).length;
  const totalLetters = (input.headline.match(/[A-Za-z]/g) || []).length;
  if (totalLetters >= 10 && upperLetters / totalLetters > 0.65) {
    score += 10;
    issues.push({
      id: uid('iss'),
      title: 'Excessive capitalization in headline',
      severity: 'Low',
      policyCategory: 'Ad Formatting & Editorial Quality',
      explanation:
        'Heavy ALL-CAPS headlines reduce ad quality scores and can trigger automated circumvention checks.',
      suggestedCorrection: 'Use natural sentence or title casing in the headline.',
    });
  }

  // Video audio uncertainty
  let audioChecked = false;
  if (input.mediaType === 'Video') {
    if (input.spokenTranscriptNote && input.spokenTranscriptNote.trim().length > 0) {
      audioChecked = true;
    } else if (config.audioCheckEnabled) {
      score += 18;
      issues.push({
        id: uid('iss'),
        title: 'Video spoken-audio check required (No transcript provided)',
        severity: 'Medium',
        policyCategory: 'Video Audio & Spoken-Claim Uncertainty',
        explanation:
          'Learned rule from Rejection Intelligence: video creatives without an audio transcript cannot be cleared for spoken promotional claims.',
        suggestedCorrection:
          'Add spoken-audio notes or verify the video voiceover manually in Approval Center before launch.',
      });
    }
  }

  // Clamp 0..100
  const riskScore = Math.min(99, Math.max(5, score));
  const riskLevel = scoreToRiskLevel(riskScore);

  // Confidence / uncertainty estimation
  let confidencePct = 89;
  const uncertaintyReasons: string[] = [];

  if (input.language !== 'English') {
    confidencePct -= 9;
    uncertaintyReasons.push(
      `${input.language} colloquialisms & regional slang may require native reviewer verification`
    );
  }
  if (input.mediaType === 'Video' && !audioChecked) {
    confidencePct -= 16;
    uncertaintyReasons.push(
      'Demo scanner does not run live speech-to-text on uploaded video audio tracks'
    );
  }
  if (!config.landingPageParityEnabled) {
    confidencePct -= 4;
    uncertaintyReasons.push(
      'Destination HTML content is not fetched in browser demo mode (URL pattern check only)'
    );
  }

  const uncertaintyNote =
    uncertaintyReasons.length > 0
      ? uncertaintyReasons.join('; ') + '.'
      : 'High rule coverage on English text and destination URL structure. Final Meta review still depends on account history and live landing-page state.';

  return {
    riskScore,
    riskLevel,
    issues,
    confidencePct: Math.max(55, confidencePct),
    uncertaintyNote,
    scannedAt: new Date().toISOString(),
    scannerMode: 'rule-based-demo',
    audioTranscriptionChecked: audioChecked,
    landingPageParityChecked: config.landingPageParityEnabled,
  };
}

export function buildCleanSuggestedCopy(creative: {
  headline: string;
  primaryText: string;
  landingPageUrl: string;
  gameName: string;
}): { headline: string; primaryText: string; landingPageUrl: string; cta: string } {
  const safeGame = creative.gameName || 'Arena';
  return {
    headline: `${safeGame}: Daily Skill Tournaments (18+)`,
    primaryText: `Compete with real players in ${safeGame}. Practice modes available daily. Verified UPI withdrawals after KYC. 18+ only; skill-based game, T&Cs apply.`,
    landingPageUrl: creative.landingPageUrl.startsWith('https://') &&
      !/(bit\.ly|generic-blog|apk|pay-499)/i.test(creative.landingPageUrl)
      ? creative.landingPageUrl
      : `https://play.hawkygaming.in/${safeGame.toLowerCase().replace(/[^a-z0-9]+/g, '-')}/tournaments`,
    cta: 'Play Now',
  };
}

export function buildRejectionAnalysis(
  creative: Creative,
  metaReason: MetaRejectionReason,
  metaDetail: string
): Omit<RejectionCase, 'id' | 'createdAt' | 'similarCreativeIds' | 'flaggedCreativeIds'> {
  let causeCategory: RootCauseCategory = 'creative';
  let identifiedMissedSignal = '';
  let recommendedImprovement = '';
  let improvementRuleId: RejectionCase['improvementRuleId'] = undefined;

  if (metaReason === 'Landing-page mismatch') {
    causeCategory = 'landing page';
    identifiedMissedSignal =
      'Hawky validated URL formatting and HTTPS, but did not inspect the live destination page headline, entry-fee parity, or bonus T&C match.';
    recommendedImprovement =
      'Enable automated Landing-Page Parity Checks to verify that promoted offers match destination page headlines and fee disclosures.';
    improvementRuleId = 'enable_lp_parity_check';
  } else if (creative.mediaType === 'Video' && !creative.scanResult.audioTranscriptionChecked) {
    causeCategory = 'creative';
    identifiedMissedSignal =
      'Original scan analyzed headline, primary text, and static metadata only. It did not transcribe spoken voiceover audio in the video creative.';
    recommendedImprovement =
      'Add speech-to-text audio transcription (English + Hindi, Kannada, Tamil, Telugu) and spoken-claim detection for all video scans.';
    improvementRuleId = 'enable_audio_check';
  } else if (metaReason === 'Misleading promotional claim') {
    causeCategory = 'creative';
    identifiedMissedSignal =
      'Copy passed initial blocklist rules because no explicit "100% guaranteed" phrase was present, but implied cash/reward promises lacked eligibility qualifiers.';
    recommendedImprovement =
      'Enable strict Cash & Bonus Qualifier rules requiring explicit T&C, bonus-credit, and 18+ disclosures alongside any ₹ figure.';
    improvementRuleId = 'enable_cash_qualifier_check';
  } else if (metaReason === 'Targeting or age restriction') {
    causeCategory = 'targeting';
    identifiedMissedSignal =
      'Creative met copy checks, but campaign geography/age targeting (18+ RMG state exclusions) fell outside permitted regional rules.';
    recommendedImprovement =
      'Add pre-launch geo-compliance checklist for restricted Indian states (e.g., 18+ age gate and state exclusions) in Approval Center.';
  } else if (metaReason === 'Account-level issue') {
    causeCategory = 'account';
    identifiedMissedSignal =
      'No creative or URL policy trigger missed; Meta enforcement appears tied to ad account trust history or RMG whitelisting status.';
    recommendedImprovement =
      'Log account-level rejections separately so creative risk scores are not distorted by non-creative enforcement.';
  } else {
    causeCategory = metaReason === 'Creative content issue' ? 'creative' : 'other';
    identifiedMissedSignal =
      metaDetail.trim() ||
      'Creative visual framing or regional idiom triggered Meta automated moderation despite clean primary text.';
    recommendedImprovement =
      'Require native-language human review and visual frame spot-checking before launch for similar creatives.';
  }

  return {
    creativeId: creative.id,
    creativeName: creative.name,
    gameName: creative.gameName,
    language: creative.language,
    mediaType: creative.mediaType,
    isHistorical: false,
    originalRiskScore: creative.scanResult.riskScore,
    originalRiskLevel: creative.scanResult.riskLevel,
    originalScanSummary:
      creative.scanResult.issues.length > 0
        ? creative.scanResult.issues.map((i) => i.title).join('; ')
        : 'No critical or high-risk text issues detected in original scan.',
    metaRejectionReason: metaReason,
    metaRejectionDetail:
      metaDetail.trim() || `Simulated Meta outcome: rejected under "${metaReason}".`,
    identifiedMissedSignal,
    causeCategory,
    recommendedImprovement,
    improvementRuleId,
    improvementApplied: false,
    validationStatus: 'pending_validation',
    validationNote: '',
  };
}

export function findSimilarCreatives(
  rejection: Pick<
    RejectionCase,
    'creativeId' | 'causeCategory' | 'mediaType' | 'metaRejectionReason' | 'language'
  >,
  creatives: Creative[]
): { creative: Creative; matchReason: string }[] {
  const results: { creative: Creative; matchReason: string }[] = [];

  for (const c of creatives) {
    if (c.id === rejection.creativeId) continue;

    // 1. Video without audio transcription when missed signal involves video/audio
    if (
      rejection.mediaType === 'Video' &&
      c.mediaType === 'Video' &&
      !c.scanResult.audioTranscriptionChecked
    ) {
      results.push({
        creative: c,
        matchReason: `Video creative (${c.language}) scanned without spoken-audio transcription`,
      });
      continue;
    }

    // 2. Landing-page mismatch pattern
    if (rejection.causeCategory === 'landing page') {
      const text = `${c.headline} ${c.primaryText}`.toLowerCase();
      if (
        /(bonus|free|cash|₹|league|tournament)/i.test(text) &&
        !c.scanResult.landingPageParityChecked
      ) {
        results.push({
          creative: c,
          matchReason: 'Promotes cash/bonus/league offer without verified landing-page parity',
        });
        continue;
      }
    }

    // 3. Misleading promotional claim / cash numbers without strong qualifiers
    if (
      rejection.metaRejectionReason === 'Misleading promotional claim' ||
      rejection.causeCategory === 'creative'
    ) {
      const text = `${c.headline} ${c.primaryText}`;
      if (/(₹|cash|bonus|win|reward|prize|कमा|जीत|బోనస్|போனஸ்|ಗೆಲುವು)/i.test(text)) {
        results.push({
          creative: c,
          matchReason: `Contains promotional cash/reward framing (${c.language})`,
        });
        continue;
      }
    }

    // 4. Same language & media type fallback for targeting/other
    if (c.language === rejection.language && c.mediaType === rejection.mediaType) {
      results.push({
        creative: c,
        matchReason: `Matches ${c.language} ${c.mediaType} cohort`,
      });
    }
  }

  return results;
}
