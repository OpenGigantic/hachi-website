import styles from './StatusPill.module.css';

export type HachiStatus = 'working' | 'on watch' | 'done' | 'blocked';

export interface StatusPillProps {
  status: HachiStatus;
}

export function StatusPill({ status }: StatusPillProps) {
  const toneClass =
    status === 'on watch'
      ? styles.watch
      : status === 'working'
        ? styles.working
        : status === 'done'
          ? styles.done
          : styles.blocked;

  return <span className={`${styles.pill} ${toneClass}`}>{status}</span>;
}
