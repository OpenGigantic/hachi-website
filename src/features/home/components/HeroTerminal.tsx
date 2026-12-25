import { useState } from 'react';
import { LoyalLoop } from '../../../components/brand/LoyalLoop';
import { Button } from '../../../components/ui/Button';
import { type HachiStatus, StatusPill } from '../../../components/ui/StatusPill';
import styles from './HeroTerminal.module.css';

type DecisionState = 'pending' | 'allowed' | 'denied';

export interface HeroTerminalProps {
  initialDecision?: DecisionState;
}

export function HeroTerminal({ initialDecision = 'pending' }: HeroTerminalProps) {
  const [decision, setDecision] = useState<DecisionState>(initialDecision);

  const status: HachiStatus =
    decision === 'allowed' ? 'done' : decision === 'denied' ? 'blocked' : 'working';
  const spent = decision === 'allowed' ? 0.04 : 0.02;
  const meterPct = decision === 'allowed' ? 22 : 14;

  return (
    <div className={styles.shell} aria-label="Interactive Hachi session preview">
      <div className={styles.bar}>
        <span>hachi run · guided tier</span>
        <StatusPill status={status} />
      </div>

      <div className={styles.body}>
        <div>
          <span className={styles.prompt}>hachi ▸</span> prepare Monday brief and verify tests
        </div>

        <div>
          <LoyalLoop width={22} />{' '}
          <span className={styles.muted}>routing ::index (30 tokens) -&gt; </span>
          <span className={styles.trust}>node[execution-protocol]</span>
        </div>

        <div>
          <span className={styles.muted}>::assertion check </span>
          <span className={styles.ok}>passed</span>{' '}
          <span className={styles.muted}>(248 tokens vs 16,000 full)</span>
        </div>

        <div className={styles.leashCard}>
          <div className={styles.leashHead}>
            <span>Hachi wants to run a command</span>
            <span className={styles.muted}>PermissionGate</span>
          </div>
          <code className={styles.leashCmd}>uv run pytest tests/auth/ -q</code>
          <div className={styles.leashWhy}>
            why: confirm your change passes existing tests before summarizing
          </div>
          <div className={styles.leashActions}>
            <div className={styles.btnGroup}>
              <Button variant="outlineBrand" size="sm" onClick={() => setDecision('allowed')}>
                Allow once
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setDecision('denied')}>
                Deny
              </Button>
            </div>
            <span className={styles.leashWhy}>you hold the leash</span>
          </div>
        </div>

        {decision === 'allowed' ? (
          <div>
            <span className={styles.ok}>14 passed in 0.82s.</span>{' '}
            <span className={styles.muted}>Task complete. Hachi is resting.</span>
          </div>
        ) : null}

        {decision === 'denied' ? (
          <div>
            <span className={styles.danger}>Command blocked by you.</span>{' '}
            <span className={styles.muted}>Hachi is blocked and needs you.</span>
          </div>
        ) : null}

        <div className={styles.footer}>
          <span>spent ${spent.toFixed(2)} of $1.00</span>
          <div className={styles.track} aria-hidden="true">
            <div className={styles.fill} style={{ width: `${meterPct}%` }} />
          </div>
          {decision !== 'pending' ? (
            <Button variant="ghost" size="sm" onClick={() => setDecision('pending')}>
              Reset
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
