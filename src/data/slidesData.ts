export interface SlideMeta {
  id: number;
  code: string;
  title: string;
  shortTitle: string;
  badgeText: string;
  badgeVariant: 'blue' | 'emerald' | 'amber';
  footerLabel: string;
  headerRight: string;
}

export const DECK_TOPIC = 'E-mail Spam & Phishing Detection System';
export const DECK_FOOTER_TOPIC = 'Topic: E-mail Spam and Phishing Detection System';

export const SLIDES_META: SlideMeta[] = [
  {
    id: 0,
    code: '01',
    title: 'Introduction',
    shortTitle: 'Introduction',
    badgeText: 'Network Security Seminar',
    badgeVariant: 'blue',
    footerLabel: 'Slide 1 of 7 — Introduction',
    headerRight: '01 / 07 · INTRODUCTION',
  },
  {
    id: 1,
    code: '02',
    title: 'Key Applications Across Industries',
    shortTitle: 'Application',
    badgeText: 'Real-World Deployment',
    badgeVariant: 'blue',
    footerLabel: 'Slide 2 of 7 — Application',
    headerRight: '02 / 07 · APPLICATION',
  },
  {
    id: 2,
    code: '03',
    title: 'Multi-Stage Filtering Working Principle',
    shortTitle: 'Working Principle',
    badgeText: 'Detection Pipeline',
    badgeVariant: 'blue',
    footerLabel: 'Slide 3 of 7 — Working Principle',
    headerRight: '03 / 07 · WORKING PRINCIPLE',
  },
  {
    id: 3,
    code: '04',
    title: 'Cisco Packet Tracer Simulation',
    shortTitle: 'Network Diagram',
    badgeText: 'Network Architecture',
    badgeVariant: 'blue',
    footerLabel: 'Slide 4 of 7 — Cisco Packet Tracer Live Simulation',
    headerRight: '04 / 07 · CISCO PACKET TRACER DIAGRAM',
  },
  {
    id: 4,
    code: '05',
    title: 'Advantages of Automated Detection',
    shortTitle: 'Advantages',
    badgeText: 'System Benefits',
    badgeVariant: 'emerald',
    footerLabel: 'Slide 5 of 7 — Advantage',
    headerRight: '05 / 07 · ADVANTAGE',
  },
  {
    id: 5,
    code: '06',
    title: 'Disadvantages & Operational Trade-offs',
    shortTitle: 'Disadvantages',
    badgeText: 'Limitations & Challenges',
    badgeVariant: 'amber',
    footerLabel: 'Slide 6 of 7 — Disadvantage',
    headerRight: '06 / 07 · DISADVANTAGE',
  },
  {
    id: 6,
    code: '07',
    title: 'Conclusion & Key Takeaways',
    shortTitle: 'Conclusion',
    badgeText: 'Summary & Outlook',
    badgeVariant: 'blue',
    footerLabel: 'Slide 7 of 7 — Conclusion',
    headerRight: '07 / 07 · CONCLUSION',
  },
];

export const SLIDE_IMAGES = {
  intro: '/src/assets/images/slide_intro_robot_1798653231637.jpg',
  application: '/src/assets/images/slide_applications_robots_1798653233130.jpg',
  pipeline: '/src/assets/images/slide_pipeline_servers_1798651904719.jpg',
  step1Auth: '/src/assets/images/slide_pipeline_servers_1798651904719.jpg',
  step2Urls: '/src/assets/images/slide_applications_robots_1798653233130.jpg',
  step3NlpMl: '/src/assets/images/slide_disadvantages_robot_1798653234902.jpg',
  step4Action: '/src/assets/images/slide_advantages_robot_1798653233344.jpg',
  simulation: '/src/assets/images/slide_pipeline_servers_1798651904719.jpg',
  advantage: '/src/assets/images/slide_advantages_robot_1798653233344.jpg',
  disadvantage: '/src/assets/images/slide_disadvantages_robot_1798653234902.jpg',
  conclusion: '/src/assets/images/slide_conclusion_robots_1798653233915.jpg',
};

export interface PipelineStep {
  id: number;
  stepLabel: string;
  badge: string;
  title: string;
  summary: string;
  summaryStrong?: { before: string; strong1: string; mid: string; strong2: string; after: string };
  proto: string;
  desc: string;
  latency: string;
  catchText: string;
  image: string;
  imageAlt: string;
  accent: 'blue' | 'amber' | 'indigo' | 'emerald';
}

export const PIPELINE_STEPS: PipelineStep[] = [
  {
    id: 0,
    stepLabel: 'Step 1',
    badge: 'STEP 1 · AUTHENTICATION',
    title: 'SPF, DKIM & DMARC',
    summary: 'Verifies sender IP records and cryptographic email signatures at the mail gateway.',
    proto: 'DNS TXT · RSA-2048 · SMTP Envelope',
    desc: "Checks whether the sending mail server IP is authorized in the domain's SPF record, validates the cryptographic DKIM signature on headers and body, and enforces DMARC alignment (p=reject / p=quarantine) to block domain spoofing.",
    latency: '~18 ms',
    catchText: 'Spoofed sender domains & forged headers',
    image: SLIDE_IMAGES.step1Auth,
    imageAlt: 'Enterprise mail server rack for SPF, DKIM, and DMARC authentication',
    accent: 'blue',
  },
  {
    id: 1,
    stepLabel: 'Step 2',
    badge: 'STEP 2 · URL INSPECTION',
    title: 'Link & Domain Check',
    summary: 'Scans embedded hyperlinks against real-time threat feeds and domain-age blacklists.',
    proto: 'WHOIS · DNSBL · Sandbox HTTP Head',
    desc: 'Extracts all embedded hyperlinks, unshortens redirects, checks domain registration age to flag lookalike typosquatting domains, and queries real-time phishing and malware threat feeds before delivery.',
    latency: '~35 ms',
    catchText: 'Credential-harvesting & homograph links',
    image: SLIDE_IMAGES.step2Urls,
    imageAlt: 'Laptop displaying domain reputation and URL safety inspection report',
    accent: 'amber',
  },
  {
    id: 2,
    stepLabel: 'Step 3',
    badge: 'STEP 3 · NLP & ML',
    title: 'Content Classification',
    summary: 'Analyzes urgency cues, spoofed brand language, and token patterns via ML models.',
    proto: 'Transformer / TF-IDF · Heuristic Scoring',
    desc: 'Tokenizes subject lines and body text to detect social-engineering urgency, brand impersonation, hidden HTML text, and anomalous sender behavior, outputting a 0–100% spam and phishing probability score.',
    latency: '~65 ms',
    catchText: 'Zero-day phishing, BEC & bulk spam',
    image: SLIDE_IMAGES.step3NlpMl,
    imageAlt: 'Monitor showing machine learning text classification and spam probability metrics',
    accent: 'indigo',
  },
  {
    id: 3,
    stepLabel: 'Step 4',
    badge: 'STEP 4 · POLICY ACTION',
    title: 'Inbox or Quarantine',
    summary: 'Routes verified mail to Inbox, holds suspicious mail in Quarantine, or drops spoofs.',
    summaryStrong: {
      before: 'Routes verified mail to ',
      strong1: 'Inbox',
      mid: ', holds suspicious mail in ',
      strong2: 'Quarantine',
      after: ', or drops spoofs.',
    },
    proto: 'MTA Routing · Quarantine Vault · SIEM Log',
    desc: 'Combines authentication, URL, and ML scores against policy thresholds: clean mail (<20%) reaches the Inbox, suspicious mail (20–80%) is held in Quarantine, and confirmed threats (>80%) are dropped at the perimeter.',
    latency: '~12 ms',
    catchText: 'Enforces zero-trust mail delivery',
    image: SLIDE_IMAGES.step4Action,
    imageAlt: 'Corporate email inbox with verified checkmarks and quarantine folder',
    accent: 'emerald',
  },
];

export type TrafficMode = 'legit' | 'phish' | 'spam';

export interface SimulationHop {
  x: number;
  y: number;
  time: string;
  last: string;
  at: string;
  type: string;
  info: string;
  layer: string;
  detail: string;
}

export const SIMULATION_HOPS: Record<TrafficMode, SimulationHop[]> = {
  legit: [
    { x: 80, y: 105, time: '0.000', last: '--', at: 'Sender-PC', type: 'SMTP', info: 'SYN', layer: 'L7 · SMTP', detail: 'Sender-PC (192.168.1.10) → Originating SMTP/25 email packet' },
    { x: 170, y: 195, time: '0.012', last: 'Sender-PC', at: 'Switch0', type: 'TCP', info: 'FWD', layer: 'L2 · 802.3', detail: 'Switch0 Fa0/1 → Forwarding frame to gateway Router0' },
    { x: 170, y: 295, time: '0.024', last: 'Switch0', at: 'Router0', type: 'SMTP', info: 'RTE', layer: 'L3 · IPv4', detail: 'Router0 Gig0/0 → Routing over WAN Se0/0/0 to ASA 5505' },
    { x: 335, y: 295, time: '0.048', last: 'Router0', at: 'ASA 5505', type: 'SMTP', info: 'ACL', layer: 'L4 · FW', detail: 'ASA 5505 Eth0/0 → ACL permit tcp any eq 25; forwarding to DMZ' },
    { x: 420, y: 125, time: '0.072', last: 'ASA 5505', at: 'Mail-Server', type: 'SMTP', info: 'PASS', layer: 'L7 · DMARC', detail: 'Mail-Server (192.168.10.2) → SPF, DKIM & DMARC PASS' },
    { x: 510, y: 295, time: '0.095', last: 'Mail-Server', at: 'Router1', type: 'SMTP', info: 'RTE', layer: 'L3 · IPv4', detail: 'Router1 Gig0/0 → Forwarding verified mail to 192.168.2.0/24' },
    { x: 665, y: 195, time: '0.108', last: 'Router1', at: 'Switch1', type: 'TCP', info: 'FWD', layer: 'L2 · 802.3', detail: 'Switch1 Fa0/24 → Switching frame to Receiver-PC Fa0/1' },
    { x: 755, y: 105, time: '0.120', last: 'Switch1', at: 'Receiver-PC', type: 'SMTP', info: 'OK', layer: 'L7 · POP3', detail: 'Receiver-PC (192.168.2.20) → Clean email DELIVERED to Inbox' },
  ],
  phish: [
    { x: 80, y: 105, time: '0.000', last: '--', at: 'Sender-PC', type: 'SMTP', info: 'SYN', layer: 'L7 · SMTP', detail: 'Sender-PC → Sending spoofed PayPal login phishing email' },
    { x: 170, y: 195, time: '0.014', last: 'Sender-PC', at: 'Switch0', type: 'TCP', info: 'FWD', layer: 'L2 · 802.3', detail: 'Switch0 Fa0/1 → Forwarding frame to gateway Router0' },
    { x: 170, y: 295, time: '0.028', last: 'Switch0', at: 'Router0', type: 'SMTP', info: 'RTE', layer: 'L3 · IPv4', detail: 'Router0 → Routing over WAN Se0/0/0 to ASA 5505' },
    { x: 335, y: 295, time: '0.052', last: 'Router0', at: 'ASA 5505', type: 'SMTP', info: 'INSP', layer: 'L4 · FW', detail: 'ASA 5505 → Deep SMTP header inspection; forwarding to DMZ' },
    { x: 420, y: 125, time: '0.078', last: 'ASA 5505', at: 'Mail-Server', type: 'SMTP', info: 'DROP', layer: 'L7 · DMARC', detail: 'Mail-Server → DMARC FAIL + Phishing URL! QUARANTINED' },
  ],
  spam: [
    { x: 80, y: 105, time: '0.000', last: '--', at: 'Sender-PC', type: 'SMTP', info: 'SYN', layer: 'L7 · SMTP', detail: 'Sender-PC → Sending bulk unsolicited spam campaign' },
    { x: 170, y: 195, time: '0.011', last: 'Sender-PC', at: 'Switch0', type: 'TCP', info: 'FWD', layer: 'L2 · 802.3', detail: 'Switch0 Fa0/1 → Forwarding frame to gateway Router0' },
    { x: 170, y: 295, time: '0.025', last: 'Switch0', at: 'Router0', type: 'SMTP', info: 'RTE', layer: 'L3 · IPv4', detail: 'Router0 → Routing over WAN Se0/0/0 to ASA 5505' },
    { x: 335, y: 295, time: '0.049', last: 'Router0', at: 'ASA 5505', type: 'SMTP', info: 'DROP', layer: 'L4 · ACL', detail: 'ASA 5505 → DNSBL IP Blacklist Match! PACKET DROPPED' },
  ],
};

export interface NetworkDeviceInfo {
  name: string;
  model: string;
  ip: string;
  zone: string;
  interfaces: string;
  role: string;
}

export const NETWORK_DEVICES: Record<string, NetworkDeviceInfo> = {
  'Sender-PC': {
    name: 'Sender-PC',
    model: 'PC-PT',
    ip: '192.168.1.10 /24',
    zone: 'Sender LAN',
    interfaces: 'Fa0 → Switch0 Fa0/1',
    role: 'Originates outbound SMTP/25 mail traffic (legitimate, phishing, or spam tests).',
  },
  Switch0: {
    name: 'Switch0',
    model: 'Cisco 2960-24TT',
    ip: 'Layer 2 VLAN 1',
    zone: 'Sender LAN',
    interfaces: 'Fa0/1 (Sender-PC), Fa0/24 (Router0)',
    role: 'Access-layer Ethernet switch forwarding frames between Sender-PC and Router0.',
  },
  Router0: {
    name: 'Router0',
    model: 'Cisco 2911',
    ip: '192.168.1.1 /24',
    zone: 'Sender LAN',
    interfaces: 'Gig0/0 (LAN), Se0/0/0 (WAN DCE)',
    role: 'Default gateway routing outbound SMTP traffic over the serial WAN link to ASA 5505.',
  },
  'ASA 5505': {
    name: 'ASA 5505',
    model: 'Cisco ASA 5505 Firewall',
    ip: 'Security Perimeter',
    zone: 'Perimeter ASA & DMZ',
    interfaces: 'Eth0/0 (Outside), Eth0/2 (DMZ), Eth0/1 (Inside)',
    role: 'Enforces extended ACLs, DNSBL IP reputation checks, and SMTP deep packet inspection.',
  },
  'Mail-Server': {
    name: 'Mail-Server (DMZ)',
    model: 'Server-PT (MTA)',
    ip: '192.168.10.2 /24',
    zone: 'Perimeter ASA & DMZ',
    interfaces: 'Fa0 (ASA Eth0/2), Fa1 (Router1 Gig0/2)',
    role: 'Isolated DMZ gateway validating SPF, DKIM, DMARC alignment, URL feeds, and ML rules.',
  },
  Router1: {
    name: 'Router1',
    model: 'Cisco 2911',
    ip: '192.168.2.1 /24',
    zone: 'Receiver LAN',
    interfaces: 'Gig0/0 (ASA), Gig0/2 (DMZ), Gig0/1 (LAN)',
    role: 'Internal gateway routing verified, policy-cleared email into Receiver LAN.',
  },
  Switch1: {
    name: 'Switch1',
    model: 'Cisco 2960-24TT',
    ip: 'Layer 2 VLAN 1',
    zone: 'Receiver LAN',
    interfaces: 'Fa0/24 (Router1), Fa0/1 (Receiver-PC)',
    role: 'Internal access switch delivering clean mail frames to end-user workstations.',
  },
  'Receiver-PC': {
    name: 'Receiver-PC',
    model: 'PC-PT',
    ip: '192.168.2.20 /24',
    zone: 'Receiver LAN',
    interfaces: 'Fa0 → Switch1 Fa0/1',
    role: 'Corporate inbox endpoint receiving authenticated email via POP3/IMAP.',
  },
};
