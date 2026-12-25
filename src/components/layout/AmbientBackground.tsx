import styles from './AmbientBackground.module.css';

export function AmbientBackground() {
  return (
    <div className={styles.root} aria-hidden="true">
      <div className={styles.atmosphere} />
      <div className={styles.grid} />
      <div className={styles.rails} />
      <div className={styles.grain} />
    </div>
  );
}
