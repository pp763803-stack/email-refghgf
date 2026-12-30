import type { PipelineStep } from '../data/slidesData';

interface PipelineStageIllustrationProps {
  accent: PipelineStep['accent'];
  stepId: number;
}

export function PipelineStageIllustration({
  accent,
  stepId,
}: PipelineStageIllustrationProps) {
  if (stepId === 0 || accent === 'blue') {
    return (
      <svg
        viewBox="0 0 360 190"
        className="w-full h-full block"
        role="img"
        aria-label="SPF, DKIM, and DMARC cryptographic email authentication schematic"
      >
        <defs>
          <linearGradient id="stage0-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EFF6FF" />
            <stop offset="100%" stopColor="#DBEAFE" />
          </linearGradient>
        </defs>
        <rect width="360" height="190" fill="url(#stage0-bg)" />
        {/* Subtle technical grid */}
        <path
          d="M0 38H360M0 76H360M0 114H360M0 152H360M60 0V190M120 0V190M180 0V190M240 0V190M300 0V190"
          stroke="#BFDBFE"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        {/* DNS records card on left */}
        <rect x="28" y="42" width="118" height="106" rx="10" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="1.5" />
        <rect x="42" y="58" width="44" height="8" rx="4" fill="#1D4ED8" />
        <rect x="42" y="76" width="88" height="6" rx="3" fill="#CBD5E1" />
        <rect x="42" y="90" width="76" height="6" rx="3" fill="#CBD5E1" />
        <rect x="42" y="108" width="52" height="12" rx="4" fill="#DBEAFE" />
        <text x="48" y="117" fontSize="7.5" fontWeight="700" fill="#1E40AF" fontFamily="IBM Plex Mono, monospace">
          SPF PASS
        </text>
        <rect x="42" y="126" width="60" height="12" rx="4" fill="#DCFCE7" />
        <text x="48" y="135" fontSize="7.5" fontWeight="700" fill="#166534" fontFamily="IBM Plex Mono, monospace">
          DKIM OK
        </text>
        {/* Connecting flow */}
        <path d="M146 95H192" stroke="#2563EB" strokeWidth="2.5" strokeDasharray="4 4" />
        <polygon points="190,89 200,95 190,101" fill="#2563EB" />
        {/* Verification shield on right */}
        <path
          d="M266 34L318 52V94C318 124 295 147 266 158C237 147 214 124 214 94V52L266 34Z"
          fill="#1E40AF"
        />
        <path
          d="M266 44L308 59V93C308 118 289 138 266 147C243 138 224 118 224 93V59L266 44Z"
          fill="#2563EB"
        />
        {/* Checkmark */}
        <path
          d="M248 95L261 108L287 80"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Alignment bar */}
        <rect x="220" y="164" width="92" height="12" rx="6" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="1" />
        <text x="266" y="172.5" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#1E3A8A" fontFamily="IBM Plex Mono, monospace">
          DMARC p=reject
        </text>
      </svg>
    );
  }

  if (stepId === 1 || accent === 'amber') {
    return (
      <svg
        viewBox="0 0 360 190"
        className="w-full h-full block"
        role="img"
        aria-label="URL link unshortening and domain reputation check schematic"
      >
        <defs>
          <linearGradient id="stage1-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="100%" stopColor="#FEF3C7" />
          </linearGradient>
        </defs>
        <rect width="360" height="190" fill="url(#stage1-bg)" />
        <path
          d="M0 38H360M0 76H360M0 114H360M0 152H360M60 0V190M120 0V190M180 0V190M240 0V190M300 0V190"
          stroke="#FDE68A"
          strokeOpacity="0.6"
          strokeWidth="1"
        />
        {/* Browser window */}
        <rect x="34" y="34" width="246" height="122" rx="10" fill="#FFFFFF" stroke="#FCD34D" strokeWidth="1.5" />
        <rect x="34" y="34" width="246" height="24" rx="10" fill="#FEF3C7" />
        <rect x="34" y="48" width="246" height="10" fill="#FEF3C7" />
        <circle cx="50" cy="46" r="3.5" fill="#F59E0B" />
        <circle cx="62" cy="46" r="3.5" fill="#FBBF24" />
        <circle cx="74" cy="46" r="3.5" fill="#FCD34D" />
        {/* URL bar */}
        <rect x="48" y="68" width="218" height="24" rx="6" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
        <text x="58" y="83" fontSize="9.5" fontWeight="600" fill="#B45309" fontFamily="IBM Plex Mono, monospace">
          paypa1-verify.example/login
        </text>
        {/* Reputation rows */}
        <rect x="48" y="102" width="126" height="16" rx="4" fill="#FEE2E2" />
        <text x="56" y="113" fontSize="8" fontWeight="700" fill="#B91C1C" fontFamily="IBM Plex Mono, monospace">
          WHOIS · Age: 3 days
        </text>
        <rect x="48" y="124" width="144" height="16" rx="4" fill="#FEF3C7" />
        <text x="56" y="135" fontSize="8" fontWeight="700" fill="#92400E" fontFamily="IBM Plex Mono, monospace">
          DNSBL · Lookalike flag
        </text>
        {/* Magnifying glass */}
        <circle cx="272" cy="112" r="36" fill="#FFFFFF" fillOpacity="0.88" stroke="#D97706" strokeWidth="5" />
        <line x1="298" y1="138" x2="324" y2="164" stroke="#B45309" strokeWidth="8" strokeLinecap="round" />
        <circle cx="272" cy="112" r="22" fill="#FEF3C7" />
        <path d="M272 99V114" stroke="#DC2626" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="272" cy="123" r="2.8" fill="#DC2626" />
      </svg>
    );
  }

  if (stepId === 2 || accent === 'indigo') {
    return (
      <svg
        viewBox="0 0 360 190"
        className="w-full h-full block"
        role="img"
        aria-label="NLP and machine learning spam probability classification schematic"
      >
        <defs>
          <linearGradient id="stage2-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EEF2FF" />
            <stop offset="100%" stopColor="#E0E7FF" />
          </linearGradient>
        </defs>
        <rect width="360" height="190" fill="url(#stage2-bg)" />
        <path
          d="M0 38H360M0 76H360M0 114H360M0 152H360M60 0V190M120 0V190M180 0V190M240 0V190M300 0V190"
          stroke="#C7D2FE"
          strokeOpacity="0.55"
          strokeWidth="1"
        />
        {/* Tokenized message card */}
        <rect x="28" y="34" width="136" height="122" rx="10" fill="#FFFFFF" stroke="#A5B4FC" strokeWidth="1.5" />
        <rect x="42" y="49" width="60" height="14" rx="4" fill="#FEE2E2" />
        <text x="48" y="59" fontSize="8" fontWeight="700" fill="#B91C1C" fontFamily="IBM Plex Mono, monospace">
          URGENT
        </text>
        <rect x="42" y="70" width="98" height="14" rx="4" fill="#E0E7FF" />
        <text x="48" y="80" fontSize="8" fontWeight="600" fill="#3730A3" fontFamily="IBM Plex Mono, monospace">
          verify account
        </text>
        <rect x="42" y="91" width="108" height="6" rx="3" fill="#CBD5E1" />
        <rect x="42" y="103" width="92" height="6" rx="3" fill="#CBD5E1" />
        <rect x="42" y="117" width="84" height="14" rx="4" fill="#FEF3C7" />
        <text x="48" y="127" fontSize="8" fontWeight="700" fill="#92400E" fontFamily="IBM Plex Mono, monospace">
          hidden HTML
        </text>
        {/* Classifier connector lines */}
        <path d="M164 62L204 82M164 95L204 95M164 128L204 108" stroke="#4F46E5" strokeWidth="2" strokeOpacity="0.7" />
        {/* Feature score card */}
        <rect x="204" y="34" width="128" height="122" rx="10" fill="#312E81" />
        <text x="218" y="54" fontSize="8.5" fontWeight="700" fill="#C7D2FE" fontFamily="IBM Plex Mono, monospace">
          RISK SCORE
        </text>
        <text x="218" y="82" fontSize="26" fontWeight="700" fill="#FFFFFF" fontFamily="IBM Plex Mono, monospace">
          94%
        </text>
        {/* Feature bars */}
        <text x="218" y="102" fontSize="7.5" fill="#C7D2FE" fontFamily="IBM Plex Mono, monospace">
          Urgency
        </text>
        <rect x="218" y="106" width="100" height="6" rx="3" fill="#4338CA" />
        <rect x="218" y="106" width="88" height="6" rx="3" fill="#F87171" />
        <text x="218" y="126" fontSize="7.5" fill="#C7D2FE" fontFamily="IBM Plex Mono, monospace">
          Spoof Lang
        </text>
        <rect x="218" y="130" width="100" height="6" rx="3" fill="#4338CA" />
        <rect x="218" y="130" width="76" height="6" rx="3" fill="#FBBF24" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 360 190"
      className="w-full h-full block"
      role="img"
      aria-label="Policy routing decision separating verified inbox mail from quarantine"
    >
      <defs>
        <linearGradient id="stage3-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ECFDF5" />
          <stop offset="100%" stopColor="#D1FAE5" />
        </linearGradient>
      </defs>
      <rect width="360" height="190" fill="url(#stage3-bg)" />
      <path
        d="M0 38H360M0 76H360M0 114H360M0 152H360M60 0V190M120 0V190M180 0V190M240 0V190M300 0V190"
        stroke="#A7F3D0"
        strokeOpacity="0.6"
        strokeWidth="1"
      />
      {/* Incoming router hub */}
      <rect x="30" y="68" width="90" height="54" rx="10" fill="#065F46" />
      <text x="75" y="92" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FFFFFF" fontFamily="IBM Plex Mono, monospace">
        POLICY
      </text>
      <text x="75" y="106" textAnchor="middle" fontSize="8" fill="#A7F3D0" fontFamily="IBM Plex Mono, monospace">
        GATEWAY
      </text>
      {/* Branch lines */}
      <path d="M120 84C155 84 155 56 196 56" fill="none" stroke="#059669" strokeWidth="2.5" />
      <polygon points="194,50 204,56 194,62" fill="#059669" />
      <path d="M120 106C155 106 155 134 196 134" fill="none" stroke="#D97706" strokeWidth="2.5" />
      <polygon points="194,128 204,134 194,140" fill="#D97706" />
      {/* Inbox card */}
      <rect x="206" y="30" width="124" height="52" rx="10" fill="#FFFFFF" stroke="#6EE7B7" strokeWidth="1.5" />
      <circle cx="228" cy="56" r="12" fill="#10B981" />
      <path d="M222 56L226 60L234 52" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <text x="248" y="53" fontSize="11" fontWeight="700" fill="#064E3B">
        Clean Inbox
      </text>
      <text x="248" y="67" fontSize="8" fill="#047857" fontFamily="IBM Plex Mono, monospace">
        Score &lt; 20%
      </text>
      {/* Quarantine card */}
      <rect x="206" y="108" width="124" height="52" rx="10" fill="#FFFFFF" stroke="#FCD34D" strokeWidth="1.5" />
      <circle cx="228" cy="134" r="12" fill="#F59E0B" />
      <path d="M224 134H232M228 130V138" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" transform="rotate(45 228 134)" />
      <text x="248" y="131" fontSize="11" fontWeight="700" fill="#78350F">
        Quarantine
      </text>
      <text x="248" y="145" fontSize="8" fill="#B45309" fontFamily="IBM Plex Mono, monospace">
        Score 20–80%
      </text>
    </svg>
  );
}
