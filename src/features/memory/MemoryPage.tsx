import { type HachiStatus, StatusPill } from '../../components/ui/StatusPill';
import { TelemetryCard } from '../../components/ui/TelemetryCard';
import styles from './MemoryPage.module.css';
import { MemoryTunnelCanvas } from './components/MemoryTunnelCanvas';

interface MemoryCardSpec {
  title: string;
  tag: string;
  status: HachiStatus;
  summary: string;
  detail: string;
}

const MEMORY_CARDS: readonly MemoryCardSpec[] = [
  {
    title: 'Editable .og facts',
    tag: 'Keyword + optional semantic search',
    status: 'done',
    summary:
      'Every fact lives in a plain-text ObjectGraph file under your local workspace so you can open, diff, or delete it in any editor.',
    detail:
      'Keyword lookup runs with zero external services, and optional local semantic search layers on when you enable embeddings.',
  },
  {
    title: 'Bounded profile and episodic recall',
    tag: 'Predictable context budget',
    status: 'on watch',
    summary:
      'Long-term preferences sit in a small bounded user profile while dated session notes stay in episodic files loaded only when relevant.',
    detail:
      'Fixed size limits keep prompts lean and prevent old sessions from crowding out current instructions.',
  },
  {
    title: 'Nightly gardener and quarantine queue',
    tag: 'Append-only synthesis',
    status: 'on watch',
    summary:
      'The nightly gardener summarizes recent episodes into new append-only files without overwriting history you already verified.',
    detail:
      'Unverified facts suggested during a run wait inside amber quarantine pods until you inspect and approve them.',
  },
];

export function MemoryPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Local memory</p>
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
              headerRight={<StatusPill status={card.status} />}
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
