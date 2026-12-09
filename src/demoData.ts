import { ActivityItem, Creative, RejectionCase, ScannerConfig } from './types';
import { runDemoScan } from './scanner';

const now = Date.now();
const minsAgo = (m: number) => new Date(now - m * 60000).toISOString();
const hoursAgo = (h: number) => new Date(now - h * 3600000).toISOString();

const defaultConfig: ScannerConfig = {
  audioCheckEnabled: false,
  landingPageParityEnabled: false,
  strictCashQualifierEnabled: false,
};

function makeCreative(
  partial: Omit<Creative, 'scanResult'> & { spokenTranscriptNote?: string }
): Creative {
  const scanResult = runDemoScan(
    {
      headline: partial.headline,
      primaryText: partial.primaryText,
      cta: partial.cta,
      landingPageUrl: partial.landingPageUrl,
      language: partial.language,
      geography: partial.geography,
      mediaType: partial.mediaType,
      mediaName: partial.mediaName,
      spokenTranscriptNote: partial.spokenTranscriptNote,
    },
    defaultConfig
  );
  return {
    ...partial,
    scanResult,
  };
}

export function createInitialCreatives(): Creative[] {
  return [
    // 4 APPROVED
    makeCreative({
      id: 'cr_01',
      name: 'Cricket Premier Fantasy — Skill Cup',
      gameName: 'Cricket Premier 11',
      mediaType: 'Image',
      mediaName: 'cricket_premier_banner_en.png',
      thumbnailSpec: {
        badge: 'CRICKET FANTASY',
        gameTitle: 'Cricket Premier 11',
        accentColor: '#10b981',
        bgGradient: 'linear-gradient(135deg, #064e3b 0%, #0f172a 100%)',
        subtitle: 'T20 Matchday Skill Leagues',
      },
      headline: 'Build Your Matchday XI & Compete Daily',
      primaryText:
        'Test your cricket strategy in 100% skill-based contests. Practice leagues open now. 18+ only; T&Cs apply.',
      cta: 'Play Now',
      landingPageUrl: 'https://play.cricketpremier11.in/tournaments',
      language: 'English',
      geography: 'Pan-India (18+, excl. restricted states)',
      monthlySpendShareInr: 6800000,
      version: 1,
      status: 'approved',
      firstPassApproved: true,
      approvalInvalidated: false,
      flaggedForReview: false,
      comments: [
        {
          id: 'cm_1',
          author: 'Aarav Mehta (Compliance)',
          text: 'Clean skill framing and valid 18+ disclosure. Approved for launch.',
          timestamp: hoursAgo(6),
          action: 'Approved',
        },
      ],
      createdAt: hoursAgo(12),
      updatedAt: hoursAgo(6),
    }),
    makeCreative({
      id: 'cr_02',
      name: 'Rummy Raja Live — Practice Tables Reel',
      gameName: 'Rummy Raja Live',
      mediaType: 'Video',
      mediaName: 'rummy_raja_practice_hi.mp4',
      thumbnailSpec: {
        badge: '13-CARD RUMMY',
        gameTitle: 'Rummy Raja Live',
        accentColor: '#38bdf8',
        bgGradient: 'linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%)',
        subtitle: 'Hindi Strategy Walkthrough',
      },
      headline: 'रम्मी राजा: कौशल से खेलें, रोज़ाना प्रैक्टिस टेबल',
      primaryText:
        'असली खिलाड़ियों के साथ 13-कार्ड रम्मी खेलें। प्रैक्टिस और टूर्नामेंट मोड उपलब्ध। केवल 18+, नियम व शर्तें लागू।',
      cta: 'Play Now',
      landingPageUrl: 'https://www.rummyrajalive.in/practice-leagues',
      language: 'Hindi',
      geography: 'Maharashtra, Rajasthan, MP, UP (18+)',
      monthlySpendShareInr: 7200000,
      version: 1,
      status: 'approved',
      firstPassApproved: true,
      approvalInvalidated: false,
      flaggedForReview: false,
      comments: [
        {
          id: 'cm_2',
          author: 'Neha Kulkarni (Compliance)',
          text: 'Hindi copy reviewed; compliant skill positioning.',
          timestamp: hoursAgo(5),
          action: 'Approved',
        },
      ],
      createdAt: hoursAgo(10),
      updatedAt: hoursAgo(5),
    }),
    makeCreative({
      id: 'cr_03',
      name: 'Ludo Blitz — Bengaluru Weekend League',
      gameName: 'Ludo Blitz Arena',
      mediaType: 'Image',
      mediaName: 'ludo_blitz_kn_card.png',
      thumbnailSpec: {
        badge: 'BOARD STRATEGY',
        gameTitle: 'Ludo Blitz Arena',
        accentColor: '#a855f7',
        bgGradient: 'linear-gradient(135deg, #4c1d95 0%, #0f172a 100%)',
        subtitle: '4-Minute Quick Matches',
      },
      headline: 'ಸ್ನೇಹಿತರೊಂದಿಗೆ ಲೂಡೋ ಬ್ಲಿಟ್ಜ್ ಆಡಿ',
      primaryText:
        '4 ನಿಮಿಷಗಳ ವೇಗದ ಪಂದ್ಯಗಳಲ್ಲಿ ನಿಮ್ಮ ತಂತ್ರವನ್ನು ಪರೀಕ್ಷಿಸಿ. ದೈನಂದಿನ ಲೀಡರ್‌ಬೋರ್ಡ್ ಸ್ಪರ್ಧೆಗಳು. 18+ ಮಾತ್ರ.',
      cta: 'Download',
      landingPageUrl: 'https://ludoblitz.in/kn/leaderboard',
      language: 'Kannada',
      geography: 'Karnataka (18+)',
      monthlySpendShareInr: 3400000,
      version: 1,
      status: 'approved',
      firstPassApproved: true,
      approvalInvalidated: false,
      flaggedForReview: false,
      comments: [
        {
          id: 'cm_3',
          author: 'Rohan Shetty (Regional Reviewer)',
          text: 'Kannada copy verified. No exaggerated reward claims.',
          timestamp: hoursAgo(4),
          action: 'Approved',
        },
      ],
      createdAt: hoursAgo(9),
      updatedAt: hoursAgo(4),
    }),
    makeCreative({
      id: 'cr_04',
      name: 'Carrom Striker Pro — Chennai Cup',
      gameName: 'Carrom Striker Pro',
      mediaType: 'Image',
      mediaName: 'carrom_striker_ta.png',
      thumbnailSpec: {
        badge: 'ARCADE SKILL',
        gameTitle: 'Carrom Striker Pro',
        accentColor: '#f59e0b',
        bgGradient: 'linear-gradient(135deg, #78350f 0%, #0f172a 100%)',
        subtitle: 'Multiplayer Carrom Physics',
      },
      headline: 'கேரம் ஸ்ட்ரைக்கர்: தினசரி திறன் போட்டிகள்',
      primaryText:
        'நண்பர்களுடன் ஆன்லைன் கேரம் விளையாடுங்கள். இலவச பயிற்சி போட்டிகள் இப்போது திறந்துள்ளன. விதிமுறைகள் பொருந்தும்.',
      cta: 'Install Now',
      landingPageUrl: 'https://carromstriker.in/tamil-cup',
      language: 'Tamil',
      geography: 'Tamil Nadu & Puducherry (18+)',
      monthlySpendShareInr: 4100000,
      version: 1,
      status: 'approved',
      firstPassApproved: true,
      approvalInvalidated: false,
      flaggedForReview: false,
      comments: [
        {
          id: 'cm_4',
          author: 'Priya Subramanian (Compliance)',
          text: 'Tamil wording matches app store listing. Ready to launch.',
          timestamp: hoursAgo(3),
          action: 'Approved',
        },
      ],
      createdAt: hoursAgo(8),
      updatedAt: hoursAgo(3),
    }),

    // 2 REJECTED
    makeCreative({
      id: 'cr_05',
      name: 'Teen Patti Royal — Guaranteed Daily Cash Reel',
      gameName: 'Teen Patti Royal',
      mediaType: 'Video',
      mediaName: 'teenpatti_guaranteed_hi.mp4',
      thumbnailSpec: {
        badge: 'CARD ARENA',
        gameTitle: 'Teen Patti Royal',
        accentColor: '#ef4444',
        bgGradient: 'linear-gradient(135deg, #7f1d1d 0%, #0f172a 100%)',
        subtitle: 'High-Spend Hindi Video',
      },
      headline: 'रोज़ ₹50,000 पक्का जीतें — 100% गारंटीड कैश!',
      primaryText:
        'बिना किसी रिस्क के खेलें और तुरंत कैश निकालें। आज ही जुड़ें और रोज़ कमाएं ₹50,000।',
      cta: 'Claim Bonus',
      landingPageUrl: 'https://teenpattiroyal.in/play',
      language: 'Hindi',
      geography: 'Delhi NCR, UP, Bihar',
      monthlySpendShareInr: 5500000,
      version: 1,
      status: 'rejected',
      firstPassApproved: false,
      approvalInvalidated: false,
      flaggedForReview: false,
      comments: [
        {
          id: 'cm_5',
          author: 'Aarav Mehta (Compliance)',
          text: 'Blocked: Direct guaranteed income claim ("पक्का जीतें / रोज़ कमाएं") will trigger immediate Meta rejection.',
          timestamp: hoursAgo(2),
          action: 'Rejected',
        },
      ],
      createdAt: hoursAgo(7),
      updatedAt: hoursAgo(2),
    }),
    makeCreative({
      id: 'cr_06',
      name: 'Spin & Win Mega Jackpot — Free Cash Banner',
      gameName: 'Spin & Win Jackpot',
      mediaType: 'Image',
      mediaName: 'spin_jackpot_te.png',
      thumbnailSpec: {
        badge: 'CASUAL REWARDS',
        gameTitle: 'Spin & Win Jackpot',
        accentColor: '#ef4444',
        bgGradient: 'linear-gradient(135deg, #881337 0%, #0f172a 100%)',
        subtitle: 'Telugu Acquisition Banner',
      },
      headline: 'ఇప్పుడే ₹5,000 ఉచిత క్యాష్! డిపాజిట్ అవసరం లేదు',
      primaryText:
        'ఉచిత క్యాష్ బోనస్ పొందండి మరియు తక్షణ క్యాష్ విత్‌డ్రా చేయండి. ఈ రోజే చివరి అవకాశం!',
      cta: 'Claim Bonus',
      landingPageUrl: 'https://promo.spinjackpot-ads.in/generic-blog',
      language: 'Telugu',
      geography: 'Andhra Pradesh & Telangana',
      monthlySpendShareInr: 2900000,
      version: 1,
      status: 'rejected',
      firstPassApproved: false,
      approvalInvalidated: false,
      flaggedForReview: false,
      comments: [
        {
          id: 'cm_6',
          author: 'Neha Kulkarni (Compliance)',
          text: 'Rejected internally: "No deposit free ₹5,000 cash" combined with generic-blog redirect URL.',
          timestamp: hoursAgo(1.5),
          action: 'Rejected',
        },
      ],
      createdAt: hoursAgo(6),
      updatedAt: hoursAgo(1.5),
    }),

    // 2 AWAITING REVIEW
    makeCreative({
      id: 'cr_07',
      name: 'Dragon Battle Arena — Boss Raid Video',
      gameName: 'Dragon Battle Arena',
      mediaType: 'Video',
      mediaName: 'dragon_battle_raid_en.mp4',
      thumbnailSpec: {
        badge: 'ACTION RPG',
        gameTitle: 'Dragon Battle Arena',
        accentColor: '#f59e0b',
        bgGradient: 'linear-gradient(135deg, #7c2d12 0%, #0f172a 100%)',
        subtitle: 'Gameplay Hook Cut v1',
      },
      headline: 'Unlock Starter Chests in 60 Seconds!',
      primaryText:
        'Build your dragon squad and battle live in 3v3 arenas. Join weekend guild raids now — hurry up, Season 4 starts soon!',
      cta: 'Claim Bonus',
      landingPageUrl: 'https://dragonbattle.in/season4',
      language: 'English',
      geography: 'Pan-India (18+)',
      monthlySpendShareInr: 4600000,
      version: 1,
      status: 'awaiting_review',
      firstPassApproved: false,
      approvalInvalidated: false,
      flaggedForReview: false,
      comments: [
        {
          id: 'cm_7',
          author: 'Hawky Scanner',
          text: 'Queued for review: Medium-risk urgency & CTA phrasing detected.',
          timestamp: minsAgo(48),
        },
      ],
      createdAt: minsAgo(50),
      updatedAt: minsAgo(48),
    }),
    makeCreative({
      id: 'cr_08',
      name: 'Kabaddi Fantasy Pro — Telugu Matchday',
      gameName: 'Kabaddi Fantasy Pro',
      mediaType: 'Image',
      mediaName: 'kabaddi_fantasy_te.png',
      thumbnailSpec: {
        badge: 'SPORTS FANTASY',
        gameTitle: 'Kabaddi Fantasy Pro',
        accentColor: '#3b82f6',
        bgGradient: 'linear-gradient(135deg, #1d4ed8 0%, #0f172a 100%)',
        subtitle: 'Pro League Contest Card',
      },
      headline: 'మీ కబడ్డీ నైపుణ్యంతో డైలీ లీగ్‌లలో ఆడండి',
      primaryText:
        'ప్రతి మ్యాచ్‌లో మీ ఫ్యాంటసీ జట్టును ఎంచుకోండి. ఫస్ట్ డిపాజిట్‌పై ₹500 బోనస్ క్రెడిట్స్. 18+ మాత్రమే, నియమాలు వర్తిస్తాయి.',
      cta: 'Claim Bonus',
      landingPageUrl: 'https://kabaddifantasy.in/home',
      language: 'Telugu',
      geography: 'Telangana & Andhra Pradesh (18+)',
      monthlySpendShareInr: 3800000,
      version: 1,
      status: 'awaiting_review',
      firstPassApproved: false,
      approvalInvalidated: false,
      flaggedForReview: false,
      comments: [
        {
          id: 'cm_8',
          author: 'Hawky Scanner',
          text: 'Awaiting regional reviewer check on bonus URL destination (/home vs /tournaments).',
          timestamp: minsAgo(32),
        },
      ],
      createdAt: minsAgo(35),
      updatedAt: minsAgo(32),
    }),

    // 2 HIGH-RISK
    makeCreative({
      id: 'cr_09',
      name: 'Fast Cash Pool — Zero Loss Promo Video',
      gameName: 'Fast Cash Pool',
      mediaType: 'Video',
      mediaName: 'fast_cash_pool_en.mp4',
      thumbnailSpec: {
        badge: '8-BALL POOL',
        gameTitle: 'Fast Cash Pool',
        accentColor: '#f97316',
        bgGradient: 'linear-gradient(135deg, #9a3412 0%, #0f172a 100%)',
        subtitle: 'Aggressive UA Cut',
      },
      headline: 'Earn ₹2,500 Daily — Risk-Free First 5 Matches!',
      primaryText:
        'Instant cash into UPI in 30 seconds! Zero loss guarantee on your first 5 pool matches today.',
      cta: 'Play Now',
      landingPageUrl: 'https://fastcashpool.in/play',
      language: 'English',
      geography: 'Pan-India',
      monthlySpendShareInr: 4900000,
      version: 1,
      status: 'high_risk',
      firstPassApproved: false,
      approvalInvalidated: false,
      flaggedForReview: false,
      comments: [
        {
          id: 'cm_9',
          author: 'Hawky Scanner',
          text: 'High-risk hold: "Risk-free" + "Earn ₹2,500 Daily" + "Instant cash into UPI" detected.',
          timestamp: minsAgo(25),
        },
      ],
      createdAt: minsAgo(26),
      updatedAt: minsAgo(25),
    }),
    makeCreative({
      id: 'cr_10',
      name: 'Jackpot Dice Arena — Kannada Direct APK',
      gameName: 'Jackpot Dice Arena',
      mediaType: 'Image',
      mediaName: 'jackpot_dice_kn.png',
      thumbnailSpec: {
        badge: 'DICE ROYALE',
        gameTitle: 'Jackpot Dice Arena',
        accentColor: '#dc2626',
        bgGradient: 'linear-gradient(135deg, #991b1b 0%, #0f172a 100%)',
        subtitle: 'Direct Download Banner',
      },
      headline: 'ಖಚಿತ ಗೆಲುವು! ದಿನಕ್ಕೆ ₹15,000 ದೈನಂದಿನ ಆದಾಯ',
      primaryText:
        'Only 1% can pass Level 3! ಉಚಿತ ₹1,000 ಬೋನಸ್ ಪಡೆಯಿರಿ — ಈಗಲೇ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.',
      cta: 'Download',
      landingPageUrl: 'http://dicearena-dl.in/build/game.apk',
      language: 'Kannada',
      geography: 'Karnataka',
      monthlySpendShareInr: 2400000,
      version: 1,
      status: 'high_risk',
      firstPassApproved: false,
      approvalInvalidated: false,
      flaggedForReview: false,
      comments: [
        {
          id: 'cm_10',
          author: 'Hawky Scanner',
          text: 'Critical hold: Unsecured APK URL + guaranteed income claim + deceptive gameplay trope.',
          timestamp: minsAgo(18),
        },
      ],
      createdAt: minsAgo(20),
      updatedAt: minsAgo(18),
    }),
  ];
}

export function createInitialRejections(): RejectionCase[] {
  return [
    {
      id: 'rej_hist_01',
      creativeId: 'hist_cr_spoken',
      creativeName: 'Ludo Champions — Tamil Voiceover Reel (Historical)',
      gameName: 'Ludo Champions',
      language: 'Tamil',
      mediaType: 'Video',
      isHistorical: true,
      originalRiskScore: 16,
      originalRiskLevel: 'Low',
      originalScanSummary:
        'Headline & primary text passed ("Play Ludo with friends daily"). No on-screen text violations detected.',
      metaRejectionReason: 'Misleading promotional claim',
      metaRejectionDetail:
        'Meta flagged Tamil spoken voiceover at 0:04–0:09 promising "தினமும் ₹10,000 நிச்சயம்" (Guaranteed ₹10,000 daily payout).',
      identifiedMissedSignal:
        'Original scan did not include audio transcription. Spoken promotional guarantee in the video audio track was invisible to text-only OCR and ad-copy rules.',
      causeCategory: 'creative',
      recommendedImprovement:
        'Add speech-to-text audio transcription (English + Indian regional languages) and spoken-claim detection for all future video scans.',
      improvementRuleId: 'enable_audio_check',
      improvementApplied: false,
      validationStatus: 'pending_validation',
      validationNote: '',
      similarCreativeIds: ['cr_02', 'cr_07', 'cr_09'],
      flaggedCreativeIds: [],
      createdAt: hoursAgo(18),
    },
    {
      id: 'rej_hist_02',
      creativeId: 'hist_cr_promo',
      creativeName: 'Rummy Rush — "₹5,000 Welcome Cash" (Historical)',
      gameName: 'Rummy Rush',
      language: 'Hindi',
      mediaType: 'Image',
      isHistorical: true,
      originalRiskScore: 28,
      originalRiskLevel: 'Medium',
      originalScanSummary:
        'Flagged mild urgency wording, but passed headline "₹5,000 Instant Welcome Cash" because no "100% guaranteed" keyword matched.',
      metaRejectionReason: 'Misleading promotional claim',
      metaRejectionDetail:
        'Meta rejected for promoting an unqualified ₹5,000 cash payout that required ₹10,000 in tiered wagering to unlock.',
      identifiedMissedSignal:
        'Unqualified monetary reward headline ("₹5,000 Welcome Cash") lacked explicit bonus-credit and T&C disclosure in primary text.',
      causeCategory: 'creative',
      recommendedImprovement:
        'Require explicit bonus-credit, deposit, and T&C qualifiers whenever a ₹ cash figure appears in headlines or primary text.',
      improvementRuleId: 'enable_cash_qualifier_check',
      improvementApplied: false,
      validationStatus: 'confirmed_gap',
      validationNote:
        'Validated by Compliance Lead: copy implied cash gift rather than locked bonus credits.',
      similarCreativeIds: ['cr_06', 'cr_08', 'cr_10'],
      flaggedCreativeIds: [],
      createdAt: hoursAgo(30),
    },
    {
      id: 'rej_hist_03',
      creativeId: 'hist_cr_lp',
      creativeName: 'Cricket Fantasy 11 — "Free Mega League" (Historical)',
      gameName: 'Cricket Fantasy 11',
      language: 'Telugu',
      mediaType: 'Image',
      isHistorical: true,
      originalRiskScore: 22,
      originalRiskLevel: 'Low',
      originalScanSummary:
        'URL format was valid HTTPS (`https://cricketfantasy11.in/offer`), so Hawky cleared destination checks.',
      metaRejectionReason: 'Landing-page mismatch',
      metaRejectionDetail:
        'Ad promoted "Free Mega League Entry", whereas the destination URL routed users to a mandatory ₹499 starter-pack checkout page.',
      identifiedMissedSignal:
        'Scanner validated URL syntax only and did not compare ad offer promises against destination page entry fees and headline parity.',
      causeCategory: 'landing page',
      recommendedImprovement:
        'Add destination-page offer parity verification before approval when creatives advertise free entry or specific bonus amounts.',
      improvementRuleId: 'enable_lp_parity_check',
      improvementApplied: false,
      validationStatus: 'confirmed_gap',
      validationNote:
        'Validated: performance team changed destination URL after creative sign-off.',
      similarCreativeIds: ['cr_06', 'cr_08'],
      flaggedCreativeIds: [],
      createdAt: hoursAgo(42),
    },
  ];
}

export function createInitialActivities(creatives?: Creative[]): ActivityItem[] {
  const c10 = creatives?.find((c) => c.id === 'cr_10');
  const c09 = creatives?.find((c) => c.id === 'cr_09');
  const c04 = creatives?.find((c) => c.id === 'cr_04');
  return [
    {
      id: 'act_1',
      timestamp: minsAgo(18),
      creativeId: 'cr_10',
      creativeName: 'Jackpot Dice Arena — Kannada Direct APK',
      action: `Blocked in pre-flight scan (Critical Risk: ${c10?.scanResult.riskScore ?? 99}/100)`,
      tone: 'danger',
    },
    {
      id: 'act_2',
      timestamp: minsAgo(25),
      creativeId: 'cr_09',
      creativeName: 'Fast Cash Pool — Zero Loss Promo Video',
      action: `Placed on High-Risk Hold (Score: ${c09?.scanResult.riskScore ?? 80}/100)`,
      tone: 'warning',
    },
    {
      id: 'act_3',
      timestamp: minsAgo(32),
      creativeId: 'cr_08',
      creativeName: 'Kabaddi Fantasy Pro — Telugu Matchday',
      action: 'Queued for regional human review in Approval Center',
      tone: 'neutral',
    },
    {
      id: 'act_4',
      timestamp: hoursAgo(3),
      creativeId: 'cr_04',
      creativeName: 'Carrom Striker Pro — Chennai Cup',
      action: `Approved by Priya Subramanian (Score: ${c04?.scanResult.riskScore ?? 8}/100)`,
      tone: 'success',
    },
    {
      id: 'act_5',
      timestamp: hoursAgo(18),
      creativeName: 'Ludo Champions — Tamil Voiceover Reel (Historical)',
      action: 'Meta Rejected (Simulated Historical) — Spoken claim missed in video audio',
      tone: 'danger',
    },
  ];
}
