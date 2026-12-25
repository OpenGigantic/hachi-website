import type { ReactNode } from 'react';
import styles from './AudienceLensVisuals.module.css';

export type LensVisualId =
  | 'everyone-tasks'
  | 'everyone-approvals'
  | 'everyone-spend'
  | 'managers-budget'
  | 'managers-audit'
  | 'managers-privacy'
  | 'engineers-og'
  | 'engineers-layers'
  | 'engineers-stack';

const CHANNELS = ['Gmail', 'Calendar', 'Drive', 'Notion', 'Slack', 'WhatsApp'];
const PROVIDERS = ['Anthropic', 'OpenRouter', 'Gemini', 'Ollama', 'MCP'];
const TIERS = ['Edges', 'Service', 'Core', 'Guards'];

const LEDGER_BARS: readonly (readonly [string, number, number, number, string, number])[] = [
  ['Turn', 28, 54, 24, '#8ca9d8', 0.65],
  ['Session', 146, 38, 40, '#8ca9d8', 0.82],
  ['Day', 264, 28, 50, '#e25a44', 0.72],
];

const PRIVACY_RINGS: readonly (readonly [
  number,
  number,
  number,
  number,
  string,
  string,
  string,
  string,
])[] = [
  [
    10,
    8,
    360,
    96,
    'rgba(140,169,216,0.06)',
    'rgba(140,169,216,0.35)',
    '#8ca9d8',
    '127.0.0.1 · Localhost bearer gateway',
  ],
  [
    26,
    34,
    328,
    60,
    'rgba(25,24,32,0.85)',
    'rgba(251,247,239,0.16)',
    '#fbf7ef',
    'OS Keyring · local secret storage',
  ],
  [
    42,
    60,
    296,
    26,
    'rgba(226,90,68,0.14)',
    'rgba(226,90,68,0.5)',
    '#e25a44',
    'Quarantine shield · memory_guard active',
  ],
];

export function renderAudienceVisual(id: LensVisualId): ReactNode {
  switch (id) {
    case 'everyone-tasks':
      return (
        <div className={styles.stage} aria-hidden="true">
          <div className={styles.channelGrid}>
            {CHANNELS.map((name, idx) => (
              <div key={name} className={styles.channelChip}>
                <span
                  className={`${styles.dot} ${idx === 2 || idx === 3 ? styles.dotTrust : ''}`}
                />
                <span>{name}</span>
              </div>
            ))}
          </div>
          <div className={styles.syncBar}>
            <span>6 channels linked</span>
            <span>{'-> local sync · 127.0.0.1'}</span>
          </div>
        </div>
      );
    case 'everyone-approvals':
      return (
        <div className={styles.stage} aria-hidden="true">
          <div className={styles.decisionBox}>
            <div className={styles.rowBetween}>
              <span className={styles.brand}>{'gate // outbound'}</span>
              <span className={styles.muted}>sandbox</span>
            </div>
            <div className={styles.decisionPrompt}>{'Send draft? -> client-summary.eml'}</div>
            <div className={styles.decisionActions}>
              <span className={styles.actionAllow}>Allow once</span>
              <span className={styles.actionDeny}>Deny</span>
            </div>
          </div>
        </div>
      );
    case 'everyone-spend':
      return (
        <div className={styles.stage} aria-hidden="true">
          <div className={styles.rowBetween}>
            <span className={styles.muted}>$0.00</span>
            <span className={styles.trust}>Spent $0.42</span>
            <span className={styles.capBadge}>HARD CAP $1.00 REFUSED</span>
          </div>
          <div className={styles.gaugeTrack}>
            <div className={styles.gaugeFill} style={{ width: '42%' }} />
            <div className={styles.gaugeCeiling} />
          </div>
          <div className={styles.rowBetween}>
            <span className={styles.muted}>Pre-call worst-case check</span>
            <span className={styles.success}>within budget</span>
          </div>
        </div>
      );
    case 'managers-budget':
      return (
        <div className={styles.stage} aria-hidden="true">
          <div className={styles.rowBetween}>
            <span className={styles.muted}>Spend ledger</span>
            <span className={styles.brand}>Ceiling enforced pre-call</span>
          </div>
          <svg viewBox="0 0 360 96" className={styles.schematicSvg} role="presentation">
            <line x1="8" y1="22" x2="352" y2="22" stroke="#e25a44" strokeDasharray="4 4" />
            <text
              x="350"
              y="15"
              textAnchor="end"
              fill="#e25a44"
              fontSize="9"
              fontFamily="monospace"
            >
              HARD CAP
            </text>
            {LEDGER_BARS.map(([label, x, y, h, fill, op]) => (
              <g key={label}>
                <rect x={x} y={y} width="68" height={h} rx="4" fill={fill} fillOpacity={op} />
                <text
                  x={x + 34}
                  y="91"
                  textAnchor="middle"
                  fill="#928c83"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  {label}
                </text>
              </g>
            ))}
          </svg>
        </div>
      );
    case 'managers-audit':
      return (
        <div className={styles.stage} aria-hidden="true">
          <div className={styles.diffCard}>
            <div className={styles.rowBetween}>
              <span className={styles.trust}>{'triage.og · v1.1 -> v1.2'}</span>
              <span className={styles.muted}>0 overwrites</span>
            </div>
            <div className={styles.diffMeta}>{'  ::version 1.2'}</div>
            <div className={styles.diffAdd}>{'+ ::changelog entry · reviewed in git'}</div>
          </div>
        </div>
      );
    case 'managers-privacy':
      return (
        <div className={styles.stage} aria-hidden="true">
          <svg viewBox="0 0 380 112" className={styles.schematicSvg} role="presentation">
            {PRIVACY_RINGS.map(([x, y, w, h, fill, stroke, tc, text]) => (
              <g key={text}>
                <rect x={x} y={y} width={w} height={h} rx="8" fill={fill} stroke={stroke} />
                <text x={x + 14} y={y + 18} fill={tc} fontSize="9.5" fontFamily="monospace">
                  {text}
                </text>
              </g>
            ))}
          </svg>
        </div>
      );
    case 'engineers-og':
      return (
        <div className={styles.stage} aria-hidden="true">
          <div className={styles.tokenRow}>
            <span className={styles.muted}>Full corpus</span>
            <div className={styles.tokenTrack}>
              <div className={styles.tokenBarFull} />
            </div>
            <span className={styles.muted}>16,000 tk</span>
          </div>
          <div className={styles.tokenRow}>
            <span className={styles.brand}>.og routed</span>
            <div className={styles.tokenTrack}>
              <div className={styles.tokenBarRouted} />
            </div>
            <span className={styles.capBadge}>248 tk · -98.5%</span>
          </div>
        </div>
      );
    case 'engineers-layers':
      return (
        <div className={styles.stage} aria-hidden="true">
          <div className={styles.tierFlow}>
            {TIERS.map((label, idx) => (
              <div key={label} className={styles.rowBetween}>
                <span className={`${styles.tierNode} ${idx >= 2 ? styles.tierNodeCore : ''}`}>
                  {label}
                </span>
                {idx < TIERS.length - 1 ? <span className={styles.muted}>{'->'}</span> : null}
              </div>
            ))}
          </div>
          <div className={styles.rowBetween}>
            <span className={styles.muted}>import-linter contract</span>
            <span className={styles.success}>CI enforced</span>
          </div>
        </div>
      );
    case 'engineers-stack':
      return (
        <div className={styles.stage} aria-hidden="true">
          <div className={styles.busLayout}>
            <div className={styles.providerStack}>
              {PROVIDERS.map((name) => (
                <span key={name} className={styles.providerPill}>
                  {name}
                </span>
              ))}
            </div>
            <span className={styles.brand}>{'-->'}</span>
            <div className={styles.endpointBox}>
              <span className={styles.muted}>OpenAI-compatible bus</span>
              <span>/v1/chat/completions</span>
            </div>
          </div>
        </div>
      );
  }
}
