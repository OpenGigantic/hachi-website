import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SdfCoreCanvas } from '../../components/motion/SdfCoreCanvas';
import { InstallCommandBox } from '../../components/ui/InstallCommandBox';
import { AudienceLensSection } from './components/AudienceLensSection';
import { CausticBackdrop, type CausticPreset } from './components/CausticBackdrop';
import { type DecisionState, HeroTerminal } from './components/HeroTerminal';
import { ScrollRevealStage } from './components/ScrollRevealStage';
import styles from './HomePage.module.css';

const PRESET_OPTIONS: readonly { readonly id: CausticPreset; readonly label: string }[] = [
  { id: 'flow', label: 'Autonomous flow' },
  { id: 'alert', label: 'Budget gate alert' },
  { id: 'sandbox', label: 'Sandboxed grid' },
];

interface ProofMetric {
  readonly tag: string;
  readonly value: string;
  readonly label: string;
  readonly fillPct: string;
  readonly barColor: string;
}

const PROOF_METRICS: readonly ProofMetric[] = [
  {
    tag: '01 // routing',
    value: '98.5%',
    label: 'fewer prompt tokens via .og index routing',
    fillPct: '98.5%',
    barColor: 'var(--color-brand)',
  },
  {
    tag: '02 // policy',
    value: '3 tiers',
    label: 'code-enforced permissions (sandbox default)',
    fillPct: '75%',
    barColor: 'var(--color-trust)',
  },
  {
    tag: '03 // boundary',
    value: 'localhost',
    label: 'bearer-token gateway and OS keyring secrets',
    fillPct: '100%',
    barColor: 'var(--color-trust)',
  },
  {
    tag: '04 // license',
    value: 'Apache-2.0',
    label: 'open source engine with arXiv 2604.27820',
    fillPct: '100%',
    barColor: 'var(--color-success)',
  },
];

export function HomePage() {
  const [pointer, setPointer] = useState({ x: 0.65, y: 0.45 });
  const [causticPreset, setCausticPreset] = useState<CausticPreset>('flow');

  const handleTerminalDecision = (decision: DecisionState): void => {
    if (decision === 'denied') {
      setCausticPreset('alert');
    } else if (decision === 'allowed') {
      setCausticPreset('sandbox');
    } else {
      setCausticPreset('flow');
    }
  };

  return (
    <>
      <section
        className={styles.hero}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setPointer({
            x: (e.clientX - rect.left) / Math.max(1, rect.width),
            y: 1 - (e.clientY - rect.top) / Math.max(1, rect.height),
          });
        }}
      >
        <CausticBackdrop pointerX={pointer.x} pointerY={pointer.y} preset={causticPreset} />

        <div className={`container ${styles.heroGrid}`}>
          <div>
            <div className={`${styles.metaPill} ${styles.mono}`}>
              <span className={styles.metaDot} aria-hidden="true" />
              <span>Open source · Apache-2.0 · Runs on your machine</span>
            </div>

            <h1 className={styles.heroTitle}>
              <span className={styles.luminous}>An autonomous agent on your machine.</span>{' '}
              <span className={styles.mutedText}>You hold the leash.</span>
            </h1>

            <p className={styles.heroLead}>
              Hachi runs tasks across your email, calendar, files, and developer tools while
              enforcing spending caps and permission checks in code. Every skill is a plain-text .og
              file you can read.
            </p>

            <InstallCommandBox />

            <div className={styles.heroActions}>
              <Link to="/for-teams" className={`${styles.linkBtn} ${styles.linkBtnPrimary}`}>
                See how it helps teams and managers
              </Link>
              <Link to="/og" className={styles.linkBtn}>
                Explore the .og format
              </Link>
            </div>

            <div className={`${styles.heroActions} ${styles.mono} ${styles.mutedText}`}>
              <span>Field state:</span>
              {PRESET_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={`${styles.shaderPill} ${styles.mono} ${causticPreset === option.id ? styles.shaderPillActive : ''}`}
                  onClick={() => setCausticPreset(option.id)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <HeroTerminal onDecisionChange={handleTerminalDecision} />
        </div>
      </section>

      <section className={styles.proofStrip} aria-label="Verified benchmarks">
        <div className={`container ${styles.proofGrid}`}>
          {PROOF_METRICS.map((metric) => (
            <div key={metric.tag} className={styles.proofCell}>
              <div className={`${styles.proofTag} ${styles.mono}`}>{metric.tag}</div>
              <div className={`${styles.proofNum} ${styles.luminous}`}>{metric.value}</div>
              <div className={styles.proofBarTrack} aria-hidden="true">
                <div
                  className={styles.proofBarFill}
                  style={{ width: metric.fillPct, backgroundColor: metric.barColor }}
                />
              </div>
              <div className={styles.proofLabel}>{metric.label}</div>
            </div>
          ))}
        </div>
      </section>

      <AudienceLensSection />

      <ScrollRevealStage />

      <section className={styles.section} aria-labelledby="sdf-core-heading">
        <div className="container">
          <div className={`${styles.glassFrame} ${styles.splitGrid}`}>
            <div>
              <div className={`${styles.kicker} ${styles.mono}`}>
                {'03 // GPU raymarched SDF core'}
              </div>
              <h2 id="sdf-core-heading" className={`${styles.sectionTitle} ${styles.luminous}`}>
                One local core, three visual surfaces.
              </h2>
              <p className={styles.coreLead}>
                Drag the real-time WebGL sculpture or switch GPU render passes below to see how one
                engine adapts across your terminal, browser, and automated runs.
              </p>

              <div className={styles.surfaceList}>
                <div className={styles.surfaceItem}>
                  <span className={styles.mono}>Volumetric SDF · Web UI</span>
                  Calm run cards, approval queues, and live spend visibility on 127.0.0.1:8787.
                </div>
                <div className={styles.surfaceItem}>
                  <span className={styles.mono}>4x4 Bayer Dither · Tactile craft</span>
                  Ordered halftone clarity echoing Hachi&apos;s pixel mascot and flat hairline
                  rules.
                </div>
                <div className={styles.surfaceItem}>
                  <span className={styles.mono}>GPU ASCII · Textual TUI &amp; CLI</span>
                  Keyboard-first terminal streaming with interrupts and the red hachi prompt.
                </div>
              </div>

              <div className={styles.heroActions}>
                <Link to="/og" className={styles.linkBtn}>
                  Inspect the .og router
                </Link>
                <Link to="/security" className={styles.linkBtn}>
                  View security layers
                </Link>
              </div>
            </div>

            <SdfCoreCanvas initialMode={0} />
          </div>
        </div>
      </section>

      <section id="install" className={styles.section}>
        <div className="container">
          <div className={`${styles.glassFrame} ${styles.splitGrid}`}>
            <div>
              <div className={`${styles.kicker} ${styles.mono}`}>{'04 // quickstart'}</div>
              <h2 className={`${styles.sectionTitle} ${styles.luminous}`}>
                Start Hachi on your computer in under a minute.
              </h2>
              <p className={styles.proofLabel}>
                The guided installer sets up uv and Python 3.11+ if needed, puts hachi on your PATH,
                and walks you through connecting a model and choosing your budget cap.
              </p>
            </div>
            <InstallCommandBox />
          </div>
        </div>
      </section>
    </>
  );
}
