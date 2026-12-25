import type { PointerEvent, ReactNode } from 'react';
import styles from './TelemetryCard.module.css';

export interface TelemetryCardProps {
  index?: string;
  tag: string;
  title: string;
  headerRight?: ReactNode;
  visual?: ReactNode;
  footer?: ReactNode;
  isFeatured?: boolean;
  className?: string;
  children: ReactNode;
}

export function TelemetryCard({
  index,
  tag,
  title,
  headerRight,
  visual,
  footer,
  isFeatured = false,
  className,
  children,
}: TelemetryCardProps) {
  const handlePointerMove = (event: PointerEvent<HTMLElement>): void => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
  };

  const classes = [styles.card, isFeatured ? styles.featured : '', className ?? '']
    .filter(Boolean)
    .join(' ');

  return (
    <article className={classes} onPointerMove={handlePointerMove}>
      <span className={styles.tickTopLeft} aria-hidden="true" />
      <span className={styles.tickBottomRight} aria-hidden="true" />

      <div className={styles.header}>
        <span className={styles.codeMeta}>
          {index ? <span className={styles.indexTag}>{`${index} //`}</span> : null}
          <span>{tag}</span>
        </span>
        {headerRight ?? null}
      </div>

      {visual ? <div className={styles.visualStage}>{visual}</div> : null}

      <div className={styles.body}>
        <h3 className={styles.title}>{title}</h3>
        {children}
      </div>

      {footer ? <div className={styles.footer}>{footer}</div> : null}
    </article>
  );
}
