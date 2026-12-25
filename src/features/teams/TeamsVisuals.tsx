import styles from './TeamsVisuals.module.css';

export type WorkflowVisualId = 'google-workspace' | 'notes' | 'channels' | 'reports';

interface WorkflowVisualProps {
  readonly id: WorkflowVisualId;
}

const CHANNELS = ['Telegram', 'Slack', 'Discord', 'WhatsApp'] as const;
const SOURCES = ['src-01', 'src-02', 'src-03', 'src-04'] as const;

export function WorkflowVisual({ id }: WorkflowVisualProps) {
  if (id === 'google-workspace') {
    return (
      <div className={styles.stage} aria-hidden="true">
        <div className={styles.rowPrimary}>
          <span className={styles.dotWorking} />
          <span className={styles.monoStrong}>ops-weekly</span>
          <span className={styles.pillAmber}>Draft ready · Hold for approval</span>
        </div>
        <div className={styles.rowMuted}>
          <span className={styles.dotTrust} />
          <span className={styles.monoText}>calendar · Thu 14:00</span>
          <span className={styles.monoDim}>2 open slots found</span>
        </div>
        <div className={styles.rowMuted}>
          <span className={styles.dotSuccess} />
          <span className={styles.monoText}>drive · q2-ops-brief.md</span>
          <span className={styles.monoDim}>summarized locally</span>
        </div>
      </div>
    );
  }

  if (id === 'notes') {
    return (
      <div className={styles.stage} aria-hidden="true">
        <div className={styles.treeRowAllow}>
          <span className={styles.monoStrong}>~/workspace/notes/</span>
          <span className={styles.badgeAllow}>✓ allowed</span>
        </div>
        <div className={styles.treeIndent}>
          <span className={styles.monoText}>standup-actions.md</span>
          <span className={styles.monoDim}>sync 09:00</span>
        </div>
        <div className={styles.treeRowDeny}>
          <span className={styles.monoText}>/system</span>
          <span className={styles.badgeDeny}>✕ blocked</span>
        </div>
      </div>
    );
  }

  if (id === 'channels') {
    return (
      <div className={styles.stage} aria-hidden="true">
        <div className={styles.channelStrip}>
          {CHANNELS.map((channel) => (
            <span key={channel} className={styles.channelChip}>
              <span className={styles.dotBrand} />
              {channel}
            </span>
          ))}
        </div>
        <div className={styles.digestFlow}>
          <span className={styles.flowLine} />
          <span className={styles.digestArrow}>-&gt;</span>
          <span className={styles.digestBadge}>1 daily brief</span>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.stage} aria-hidden="true">
      <div className={styles.reportHeader}>
        <span className={styles.monoStrong}>4 local sources · plain-text audit log</span>
        <span className={styles.badgeAllow}>verified</span>
      </div>
      <div className={styles.sourceStrip}>
        {SOURCES.map((source) => (
          <span key={source} className={styles.sourceChip}>
            {source}
          </span>
        ))}
      </div>
      <div className={styles.rowMuted}>
        <span className={styles.dotSuccess} />
        <span className={styles.monoText}>weekly-ops-report.md</span>
        <span className={styles.monoDim}>ready for sign-off</span>
      </div>
    </div>
  );
}
