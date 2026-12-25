import styles from './LoyalLoop.module.css';

export interface LoyalLoopProps {
  width?: number;
  label?: string;
}

const LOOP_PATH =
  'M50 28 C39 15 34 10 24 10 A18 18 0 0 0 24 46 C34 46 39 41 50 28 C61 15 66 10 76 10 A18 18 0 0 1 76 46 C66 46 61 41 50 28Z';

export function LoyalLoop({ width = 26, label = 'Hachi is working' }: LoyalLoopProps) {
  const height = Math.round(width * 0.56);
  return (
    <svg
      className={styles.loop}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 56"
      width={width}
      height={height}
      role="img"
      aria-label={label}
    >
      <path
        d={LOOP_PATH}
        fill="none"
        stroke="var(--color-line)"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        className={styles.trace}
        d={LOOP_PATH}
        fill="none"
        stroke="var(--color-brand)"
        strokeWidth="9"
        strokeLinecap="round"
      />
    </svg>
  );
}
