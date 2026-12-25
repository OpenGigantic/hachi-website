import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import type { PerformanceTier } from '../../lib/perf/performanceTier';
import { usePerformanceBudget } from '../../lib/perf/usePerformanceBudget';
import { HachiMark } from '../brand/HachiMark';
import { AsciiMascotCanvas, type MascotPose } from '../ui/AsciiMascotCanvas';
import { AmbientBackground } from './AmbientBackground';
import styles from './SiteLayout.module.css';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', end: true },
  { to: '/for-teams', label: 'For teams', end: false },
  { to: '/og', label: '.og format', end: false },
  { to: '/security', label: 'Security', end: false },
  { to: '/memory', label: 'Memory', end: false },
] as const;

const POSE_CAPTIONS: Record<MascotPose, string> = {
  watch: 'Hachi is on watch',
  working: 'Hachi is working',
  blocked: 'Hachi is blocked and needs you',
  resting: 'Task complete. Hachi is resting',
};

const TIER_LABELS: Record<PerformanceTier, string> = {
  high: 'High',
  medium: 'Balanced',
  low: 'Eco',
};

export function SiteLayout() {
  const [pose, setPose] = useState<MascotPose>('watch');
  const { budget, setTier } = usePerformanceBudget();

  return (
    <div className={styles.siteShell}>
      <AmbientBackground />
      <header className={styles.header}>
        <div className={`container ${styles.navInner}`}>
          <Link to="/" className={styles.brand} aria-label="hachi home">
            <HachiMark size={30} />
            <span className={styles.wordmark}>hachi</span>
            <span className={styles.endorsement}>by Open Gigantic</span>
          </Link>

          <nav className={styles.links} aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `${styles.link} ${isActive ? styles.activeLink : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className={styles.actions}>
            <a
              className={styles.link}
              href="https://arxiv.org/abs/2604.27820"
              target="_blank"
              rel="noreferrer"
            >
              Paper
            </a>
            <a className={styles.installLink} href="/#install">
              Install hachi
            </a>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerGridBg} aria-hidden="true" />
        <div className={styles.footerWatermark} aria-hidden="true">
          hachi
        </div>
        <div className={`container ${styles.footerGrid}`}>
          <div className={styles.footerMeta}>
            <div className={styles.brand}>
              <HachiMark size={26} />
              <span className={styles.wordmark}>hachi</span>
            </div>
            <div className={styles.footerTelemetry}>
              localhost engine · Apache-2.0 · you hold the leash
            </div>
            <p className={styles.footerCopy}>
              Hachi by Open Gigantic. Open-source local-first autonomous agent engine under
              Apache-2.0. The .og specification and paper (arXiv 2604.27820) are published under CC
              BY 4.0.
            </p>
            <div className={styles.footerLinks}>
              <Link to="/for-teams">For teams and managers</Link>
              <Link to="/og">.og format</Link>
              <Link to="/security">Security</Link>
              <Link to="/memory">Memory</Link>
              <a href="https://github.com/OpenGigantic/hachi" target="_blank" rel="noreferrer">
                GitHub
              </a>
              <a href="https://pypi.org/project/hachi-og/" target="_blank" rel="noreferrer">
                PyPI
              </a>
            </div>

            <fieldset className={styles.poseRow} aria-label="Graphics performance mode">
              <span className={styles.perfLabel}>Graphics:</span>
              {(['high', 'medium', 'low'] as const).map((tierOption) => (
                <button
                  key={tierOption}
                  type="button"
                  aria-pressed={budget.tier === tierOption}
                  className={`${styles.poseBtn} ${budget.tier === tierOption ? styles.poseBtnActive : ''}`}
                  onClick={() => setTier(tierOption)}
                >
                  {TIER_LABELS[tierOption]}
                </button>
              ))}
            </fieldset>
          </div>

          <div className={styles.mascotCol}>
            <AsciiMascotCanvas pose={pose} height={180} caption={POSE_CAPTIONS[pose]} />
            <fieldset className={styles.poseRow} aria-label="Mascot status preview">
              {(['watch', 'working', 'blocked', 'resting'] as const).map((nextPose) => (
                <button
                  key={nextPose}
                  type="button"
                  className={`${styles.poseBtn} ${pose === nextPose ? styles.poseBtnActive : ''}`}
                  onClick={() => setPose(nextPose)}
                >
                  {nextPose === 'watch' ? 'on watch' : nextPose}
                </button>
              ))}
            </fieldset>
          </div>
        </div>
      </footer>
    </div>
  );
}
