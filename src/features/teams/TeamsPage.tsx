import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { type HachiStatus, StatusPill } from '../../components/ui/StatusPill';
import styles from './TeamsPage.module.css';

type PermissionTier = 'sandbox' | 'guided' | 'unrestricted';

interface WorkflowCard {
  readonly id: string;
  readonly title: string;
  readonly status: HachiStatus;
  readonly copy: string;
  readonly boundary: string;
}

interface TierSpec {
  readonly id: PermissionTier;
  readonly label: string;
  readonly summary: string;
  readonly approvalBehavior: string;
  readonly quarantineBehavior: string;
}

const WORKFLOW_CARDS: readonly WorkflowCard[] = [
  {
    id: 'google-workspace',
    title: 'Gmail, Calendar, and Drive triage',
    status: 'on watch',
    copy: 'Sort incoming mail, prepare draft replies for review, summarize shared Drive documents, and find open meeting times without manual inbox sorting.',
    boundary: 'Reads and drafts stay local until you confirm external sends.',
  },
  {
    id: 'notes',
    title: 'Notion and local notes',
    status: 'working',
    copy: 'Turn meeting transcripts into action lists, keep local markdown folders organized, and update Notion project pages on a set schedule.',
    boundary: 'File writes stay inside the workspace folders you allow.',
  },
  {
    id: 'channels',
    title: 'Telegram, Slack, Discord, and WhatsApp watch',
    status: 'on watch',
    copy: 'Track routine questions across team channels, gather daily status updates, and deliver one concise digest instead of constant notifications.',
    boundary: 'Channel credentials stay in your operating system keyring.',
  },
  {
    id: 'reports',
    title: 'Browser and report drafting',
    status: 'done',
    copy: 'Collect facts from approved web pages, assemble weekly operations reports, and format checklists ready for a final human read-through.',
    boundary: 'Every source link and edit is logged in plain text.',
  },
];

const TIER_SPECS: Record<PermissionTier, TierSpec> = {
  sandbox: {
    id: 'sandbox',
    label: 'sandbox',
    summary:
      'Default tier. Reads workspace files and prepares drafts while blocking shell commands and external writes until approved.',
    approvalBehavior:
      'Every write outside the workspace, external send, and shell command pauses for your yes or no.',
    quarantineBehavior:
      'Unfamiliar tool calls and untrusted inputs enter the quarantine queue before execution.',
  },
  guided: {
    id: 'guided',
    label: 'guided',
    summary:
      'Balanced tier for daily operations. Pre-approved workspace tools run automatically while irreversible or external actions ask first.',
    approvalBehavior:
      'Routine workspace edits run unattended; file deletes, setting changes, and outbound sends ask first.',
    quarantineBehavior:
      'Higher-impact requests and unverified external triggers pause in the quarantine queue.',
  },
  unrestricted: {
    id: 'unrestricted',
    label: 'unrestricted',
    summary:
      'Full local execution for trusted solo machines. Runs enabled tools without per-action prompts while keeping spend caps and audit logs active.',
    approvalBehavior:
      'Enabled tools run without approval prompts; daily budget limits still refuse over-cap calls.',
    quarantineBehavior:
      'Policy blocks are bypassed for approved tools, while refused budget calls remain in the audit log.',
  },
};

const TIER_ORDER: readonly PermissionTier[] = ['sandbox', 'guided', 'unrestricted'];

export function TeamsPage() {
  const [dailyBudget, setDailyBudget] = useState<number>(2.5);
  const [tier, setTier] = useState<PermissionTier>('sandbox');

  const activeTier = TIER_SPECS[tier];
  const formattedDaily = `$${dailyBudget.toFixed(2)}`;
  const formattedMonthly = `$${(dailyBudget * 30).toFixed(2)}`;

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className="container">
          <div className={styles.eyebrow}>
            <span className={styles.eyebrowDot} aria-hidden="true" />
            <span>For everyday work and operations leaders</span>
          </div>
          <h1 className={styles.title}>Give your work an assistant without giving up control.</h1>
          <p className={styles.lead}>
            Hachi handles inbox triage, note updates, channel digests, and report drafts on your
            computer. Managers get predictable daily spending caps, readable audit trails, and
            code-enforced approval tiers.
          </p>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="everyday-workflows-heading">
        <div className="container">
          <div className={styles.sectionHead}>
            <h2 id="everyday-workflows-heading" className={styles.sectionTitle}>
              Everyday workflows in plain English
            </h2>
            <p className={styles.sectionCopy}>
              You do not need to write code to use Hachi. Connect the tools you already use and keep
              final sign-off on every message or change that matters.
            </p>
          </div>

          <div className={styles.workflowGrid}>
            {WORKFLOW_CARDS.map((card) => (
              <article key={card.id} className={styles.card}>
                <div className={styles.cardHeader}>
                  <h3 className={styles.cardTitle}>{card.title}</h3>
                  <StatusPill status={card.status} />
                </div>
                <p className={styles.cardCopy}>{card.copy}</p>
                <p className={styles.cardMeta}>{card.boundary}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="spend-planner-heading">
        <div className="container">
          <div className={styles.sectionHead}>
            <h2 id="spend-planner-heading" className={styles.sectionTitle}>
              Management spend and approval planner
            </h2>
            <p className={styles.sectionCopy}>
              Pick a daily budget cap and permission tier to see the exact guardrails Hachi enforces
              in code before a model call or tool action runs.
            </p>
          </div>

          <div className={styles.planner}>
            <div className={styles.controls}>
              <div className={styles.controlGroup}>
                <div className={styles.labelRow}>
                  <label htmlFor="daily-budget-slider" className={styles.label}>
                    Daily budget limit
                  </label>
                  <span className={styles.budgetValue}>{formattedDaily} / day</span>
                </div>
                <input
                  id="daily-budget-slider"
                  type="range"
                  min={0.5}
                  max={10}
                  step={0.25}
                  value={dailyBudget}
                  onChange={(event) => setDailyBudget(Number(event.target.value))}
                  className={styles.slider}
                />
                <div className={styles.sliderScale}>
                  <span>$0.50</span>
                  <span>30-day ceiling: {formattedMonthly}</span>
                  <span>$10.00</span>
                </div>
              </div>

              <div className={styles.controlGroup}>
                <span className={styles.label}>Permission tier</span>
                <fieldset className={styles.tierButtons} aria-label="Permission tier">
                  {TIER_ORDER.map((item) => (
                    <Button
                      key={item}
                      variant={tier === item ? 'primary' : 'secondary'}
                      size="sm"
                      aria-pressed={tier === item}
                      onClick={() => setTier(item)}
                    >
                      {TIER_SPECS[item].label}
                    </Button>
                  ))}
                </fieldset>
                <p className={styles.tierSummary}>{activeTier.summary}</p>
              </div>
            </div>

            <div className={styles.outcomePanel}>
              <h3 className={styles.outcomeHeading}>
                Active behavior at {formattedDaily}/day in {activeTier.label} mode
              </h3>
              <ul className={styles.ruleList}>
                <li className={styles.ruleItem}>
                  <div className={styles.ruleTitle}>Worst-case pre-call cost refusal</div>
                  <p className={styles.ruleText}>
                    Before sending a request to a model, Hachi calculates the worst-case token cost
                    and refuses the call if it would cross {formattedDaily} today. Your 30-day spend
                    cannot exceed {formattedMonthly}.
                  </p>
                </li>
                <li className={styles.ruleItem}>
                  <div className={styles.ruleTitle}>Permission and quarantine queue</div>
                  <p className={styles.ruleText}>
                    {activeTier.approvalBehavior} {activeTier.quarantineBehavior}
                  </p>
                </li>
                <li className={styles.ruleItem}>
                  <div className={styles.ruleTitle}>OS keyring secrets</div>
                  <p className={styles.ruleText}>
                    API keys and connector tokens stay in your machine&apos;s OS keyring, resolved
                    only when a tool runs and kept out of plain-text prompts.
                  </p>
                </li>
                <li className={styles.ruleItem}>
                  <div className={styles.ruleTitle}>Readable .og changelog audit trail</div>
                  <p className={styles.ruleText}>
                    Every skill file logs updates in a plain-text ::changelog section so managers
                    can inspect what changed, when, and why.
                  </p>
                </li>
              </ul>
            </div>
          </div>

          <aside className={styles.scopeNote} aria-label="Deployment scope">
            <h3 className={styles.scopeTitle}>Local, single-tenant by design</h3>
            <p className={styles.scopeCopy}>
              Hachi is single-tenant and runs locally on each machine. Each person installs Hachi on
              their own computer with their own OS keyring credentials, local workspace files, and
              daily spending cap. There is no shared cloud tenant holding company data.
            </p>
          </aside>
        </div>
      </section>
    </div>
  );
}
