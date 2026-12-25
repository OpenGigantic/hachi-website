import type { ReactNode } from 'react';
import { type HachiStatus, StatusPill } from '../../components/ui/StatusPill';
import { TelemetryCard } from '../../components/ui/TelemetryCard';
import styles from './MemoryPage.module.css';
import { MemoryTunnelCanvas } from './components/MemoryTunnelCanvas';

type MemoryVisualId = 'facts' | 'budget' | 'timeline';

interface MemoryCardSpec {
  readonly id: MemoryVisualId;
  readonly span: 'wide' | 'narrow' | 'full';
  readonly title: string;
  readonly tag: string;
  readonly status: HachiStatus;
  readonly summary: string;
  readonly detail: string;
}

const TIMELINE_STEPS = [
  { label: 'episode', state: 'logged' },
  { label: 'gardener append', state: 'immutable' },
  { label: 'quarantine approval', state: 'review' },
  { label: 'verified', state: 'active' },
] as const;

const MEMORY_CARDS: readonly MemoryCardSpec[] = [
  {
    id: 'facts',
    span: 'wide',
    title: 'Editable .og facts',
    tag: 'Keyword + optional semantic search',
    status: 'done',
    summary:
      'Every fact lives in a plain-text ObjectGraph file under your local workspace so you can open, diff, or delete it in any editor.',
    detail:
      'Keyword lookup runs with zero external services, and optional local semantic search layers on when you enable embeddings.',
  },
  {
    id: 'budget',
    span: 'narrow',
    title: 'Bounded profile and episodic recall',
    tag: 'Predictable context budget',
    status: 'on watch',
    summary:
      'Long-term preferences sit in a small bounded user profile while dated session notes stay in episodic files loaded only when relevant.',
    detail:
      'Fixed size limits keep prompts lean and prevent old sessions from crowding out current instructions.',
  },
  {
    id: 'timeline',
    span: 'full',
    title: 'Nightly gardener and quarantine queue',
    tag: 'Append-only synthesis',
    status: 'on watch',
    summary:
      'The nightly gardener summarizes recent episodes into new append-only files without overwriting history you already verified.',
    detail:
      'Unverified facts suggested during a run wait inside amber quarantine pods until you inspect and approve them.',
  },
];

function renderMemoryVisual(id: MemoryVisualId): ReactNode {
  if (id === 'facts') {
    return (
      <div className={styles.visualBlock} aria-hidden="true">
        <div className={styles.codeBar}>
          <span className={styles.filePath}>workspace/memory/facts.og</span>
          <span className={styles.badgeSuccess}>git diffable</span>
        </div>
        <pre className={styles.ogSnippet}>
          {
            '::fact release-window\n  cadence: weekly Thursday 14:00 UTC\n  owner: ops-desk\n  verified: 2026-04-14'
          }
        </pre>
      </div>
    );
  }

  if (id === 'budget') {
    return (
      <div className={styles.visualBlock} aria-hidden="true">
        <div className={styles.budgetRow}>
          <span className={styles.filePath}>user-profile.og</span>
          <span className={styles.budgetMetric}>312 / 600 tk</span>
        </div>
        <div className={styles.budgetTrack}>
          <div className={styles.budgetFill} />
        </div>
        <div className={styles.budgetFoot}>
          <span>52% cap used</span>
          <span>2 of 48 episodic notes loaded</span>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.timeline} aria-hidden="true">
      {TIMELINE_STEPS.map((step, index) => (
        <div key={step.label} className={styles.timelineItem}>
          <div className={styles.timelineNode}>
            <span className={styles.timelineStep}>{String(index + 1).padStart(2, '0')}</span>
            <span className={styles.timelineLabel}>{step.label}</span>
            <span className={styles.timelineState}>{step.state}</span>
          </div>
          {index < TIMELINE_STEPS.length - 1 ? (
            <span className={styles.timelineArrow}>-&gt;</span>
          ) : null}
        </div>
      ))}
    </div>
  );
}

const SPAN_CLASS_MAP: Record<MemoryCardSpec['span'], string | undefined> = {
  wide: styles.bentoWide,
  narrow: styles.bentoNarrow,
  full: styles.bentoFull,
};

export function MemoryPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.eyebrow}>
          <span className={styles.eyebrowDot} aria-hidden="true" />
          <span>Local memory</span>
        </div>
        <h1 className={styles.headline}>
          Memory stored in plain-text files you can read and edit.
        </h1>
        <p className={styles.lead}>
          Hachi avoids opaque vector databases as a source of truth. Facts, profiles, and digests
          live as inspectable .og files on disk.
        </p>
      </header>

      <section className={styles.section} aria-labelledby="tunnel-heading">
        <div className={styles.sectionHeader}>
          <h2 id="tunnel-heading" className={styles.sectionTitle}>
            Inspect the .og memory canyon
          </h2>
          <p className={styles.sectionNote}>
            Run the append-only nightly gardener or approve a quarantined proposal to see how
            verified crystals enter memory without overwriting older records.
          </p>
        </div>
        <MemoryTunnelCanvas />
      </section>

      <section className={styles.section} aria-labelledby="pillars-heading">
        <div className={styles.sectionHeader}>
          <h2 id="pillars-heading" className={styles.sectionTitle}>
            How Hachi keeps memory legible
          </h2>
        </div>

        <div className={styles.cardGrid}>
          {MEMORY_CARDS.map((card, idx) => (
            <TelemetryCard
              key={card.title}
              index={String(idx + 1).padStart(2, '0')}
              tag={card.tag}
              title={card.title}
              className={SPAN_CLASS_MAP[card.span]}
              headerRight={<StatusPill status={card.status} />}
              visual={renderMemoryVisual(card.id)}
              footer={card.detail}
              isFeatured={idx === 2}
            >
              <p className={styles.cardBody}>{card.summary}</p>
            </TelemetryCard>
          ))}
        </div>
      </section>
    </div>
  );
}
