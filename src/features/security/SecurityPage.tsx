import { type HachiStatus, StatusPill } from '../../components/ui/StatusPill';
import styles from './SecurityPage.module.css';
import { IsometricStackCanvas } from './components/IsometricStackCanvas';

interface SecurityControlRow {
  readonly code: string;
  readonly control: string;
  readonly mechanism: string;
  readonly guarantee: string;
  readonly status: HachiStatus;
}

const SECURITY_CONTROLS: readonly SecurityControlRow[] = [
  {
    code: '01',
    control: 'Gateway auth',
    mechanism: 'Constant-time bearer token check bound to 127.0.0.1 by default.',
    guarantee:
      'Prevents timing leaks and keeps the control plane off public interfaces unless configured.',
    status: 'on watch',
  },
  {
    code: '02',
    control: 'Safe default',
    mechanism: 'Falls back to sandbox mode if device-permissions.og is missing or malformed.',
    guarantee: 'Broken or absent permission files tighten access instead of opening host tools.',
    status: 'on watch',
  },
  {
    code: '03',
    control: 'Credentials',
    mechanism: 'Stored in the OS keyring and resolved only when a tool call requires them.',
    guarantee: 'Secrets stay out of startup prompts, environment leaks, and model context.',
    status: 'done',
  },
  {
    code: '04',
    control: 'Memory writes',
    mechanism: 'Agent-proposed facts enter a quarantine queue before joining active memory.',
    guarantee: 'Untrusted inputs cannot rewrite long-term memory without your approval.',
    status: 'on watch',
  },
  {
    code: '05',
    control: 'CI gates',
    mechanism: 'Automated security-audit, pip-audit, and secret scan run on every pull request.',
    guarantee: 'Known vulnerabilities, leaked tokens, and layer violations fail before merge.',
    status: 'done',
  },
];

export function SecurityPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.eyebrow}>
          <span className={styles.eyebrowDot} aria-hidden="true" />
          <span>Security architecture</span>
        </div>
        <h1 className={styles.headline}>Guardrails enforced in code, never left to the prompt.</h1>
        <p className={styles.lead}>
          Hachi separates untrusted inputs, engine execution, service boundaries, and credentials
          with deterministic checks in Python and CI.
        </p>
      </header>

      <section className={styles.section} aria-labelledby="stack-heading">
        <div className={styles.sectionHeader}>
          <h2 id="stack-heading" className={styles.sectionTitle}>
            Enforced module layers
          </h2>
          <p className={styles.sectionNote}>
            Move your pointer across the stack to inspect layer boundaries, adjust separation, or
            trigger a blocked flow.
          </p>
        </div>
        <IsometricStackCanvas />
      </section>

      <section className={styles.section} aria-labelledby="controls-heading">
        <div className={styles.sectionHeader}>
          <h2 id="controls-heading" className={styles.sectionTitle}>
            Runtime and CI security controls
          </h2>
          <p className={styles.sectionNote}>
            Every control below runs outside the language model loop so prompt text cannot override
            it.
          </p>
        </div>

        <div className={styles.tableWrap}>
          <div className={styles.tableTelemetryBar}>
            <span className={styles.telemetryLabel}>
              <span className={styles.telemetryDot} aria-hidden="true" />
              Runtime &amp; CI enforcement matrix · 5 active guards
            </span>
            <span className={styles.telemetryCode}>mode: code-enforced</span>
          </div>
          <div className={styles.tableScroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Control</th>
                  <th scope="col">Enforcement</th>
                  <th scope="col">Why it holds</th>
                  <th scope="col">State</th>
                </tr>
              </thead>
              <tbody>
                {SECURITY_CONTROLS.map((row) => (
                  <tr key={row.control}>
                    <td className={styles.controlCell}>
                      <span className={styles.controlBadge}>{row.code}</span>
                      <span className={styles.controlName}>{row.control}</span>
                    </td>
                    <td>{row.mechanism}</td>
                    <td className={styles.mutedCell}>{row.guarantee}</td>
                    <td className={styles.statusCell}>
                      <StatusPill status={row.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
