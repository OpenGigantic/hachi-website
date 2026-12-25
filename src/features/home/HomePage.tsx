import { useState } from 'react';
import { Link } from 'react-router-dom';
import { InstallCommandBox } from '../../components/ui/InstallCommandBox';
import { AudienceLensSection } from './components/AudienceLensSection';
import { CausticBackdrop } from './components/CausticBackdrop';
import { HeroTerminal } from './components/HeroTerminal';
import { ScrollRevealStage } from './components/ScrollRevealStage';
import styles from './HomePage.module.css';

export function HomePage() {
  const [pointer, setPointer] = useState({ x: 0.65, y: 0.45 });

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
        <CausticBackdrop pointerX={pointer.x} pointerY={pointer.y} />

        <div className={`container ${styles.heroGrid}`}>
          <div>
            <div className={styles.metaPill}>
              <span className={styles.metaDot} aria-hidden="true" />
              <span>Open source · Apache-2.0 · Runs on your machine</span>
            </div>

            <h1 className={styles.heroTitle}>
              An autonomous agent on your machine. You hold the leash.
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
          </div>

          <HeroTerminal />
        </div>
      </section>

      <section className={styles.proofStrip} aria-label="Verified benchmarks">
        <div className={`container ${styles.proofGrid}`}>
          <div className={styles.proofCell}>
            <div className={styles.proofNum}>98.5%</div>
            <div className={styles.proofLabel}>fewer prompt tokens via .og index routing</div>
          </div>
          <div className={styles.proofCell}>
            <div className={styles.proofNum}>3 tiers</div>
            <div className={styles.proofLabel}>code-enforced permissions (sandbox default)</div>
          </div>
          <div className={styles.proofCell}>
            <div className={styles.proofNum}>localhost</div>
            <div className={styles.proofLabel}>bearer-token gateway and OS keyring secrets</div>
          </div>
          <div className={styles.proofCell}>
            <div className={styles.proofNum}>Apache-2.0</div>
            <div className={styles.proofLabel}>open source engine with arXiv 2604.27820</div>
          </div>
        </div>
      </section>

      <AudienceLensSection />

      <ScrollRevealStage />

      <section id="install" className={styles.ctaSection}>
        <div className="container">
          <div className={styles.ctaBox}>
            <div>
              <h2 className={styles.ctaTitle}>Start Hachi on your computer in under a minute.</h2>
              <p className={styles.ctaCopy}>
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
