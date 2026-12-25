import { useState } from 'react';
import { SdfCoreCanvas } from '../../components/motion/SdfCoreCanvas';
import { Button } from '../../components/ui/Button';
import styles from './OgPage.module.css';

interface SampleQuery {
  readonly id: string;
  readonly prompt: string;
  readonly file: string;
  readonly indexMatch: string;
  readonly nodeSnippet: string;
  readonly assertionRule: string;
  readonly changelogEntry: string;
  readonly routedTokens: number;
}

const FULL_PROMPT_TOKENS = 16000;
const BENCHMARK_ROUTED_TOKENS = 248;
const BENCHMARK_SAVINGS_PCT = '98.5%';

const SAMPLE_QUERIES: readonly SampleQuery[] = [
  {
    id: 'weekly-summary',
    prompt: 'Draft a weekly ops summary from Gmail and Calendar',
    file: 'workspace-triage.og',
    indexMatch:
      '::index  weekly-summary | keywords: gmail, calendar, ops, summary -> node#weekly-summary',
    nodeSnippet:
      '::node weekly-summary\n1. Read unread threads labeled ops-weekly.\n2. Pull meetings from the past 5 days.\n3. Draft a 6-bullet brief in local drafts/.',
    assertionRule:
      '::assertion  no-external-send: draft stays on disk until explicit user approval.',
    changelogEntry:
      '::changelog  2026-04-12  Added calendar date-window filter to skip cancelled invites.',
    routedTokens: 248,
  },
  {
    id: 'sandbox-check',
    prompt: 'Check if this shell command is allowed in sandbox mode',
    file: 'permission-guard.og',
    indexMatch:
      '::index  sandbox-boundary | keywords: shell, sandbox, tier, permission -> node#sandbox-boundary',
    nodeSnippet:
      '::node sandbox-boundary\n1. Parse command binary and target paths.\n2. Deny shell execution under sandbox tier.\n3. Queue request in quarantine with reason.',
    assertionRule:
      '::assertion  code-enforced-tier: shell calls never run without human confirmation in sandbox.',
    changelogEntry:
      '::changelog  2026-04-08  Aligned quarantine message wording with gateway audit schema.',
    routedTokens: 214,
  },
  {
    id: 'budget-audit',
    prompt: 'Audit yesterday spend and recent skill edits',
    file: 'budget-ledger.og',
    indexMatch:
      '::index  changelog-review | keywords: spend, budget, audit, edits -> node#changelog-review',
    nodeSnippet:
      '::node changelog-review\n1. Sum local turn ledger costs for the prior 24 hours.\n2. Collect ::changelog headers from modified .og files.\n3. Output plain-text table sorted by timestamp.',
    assertionRule:
      '::assertion  pre-call-cap: refuse model calls whose worst-case estimate exceeds daily cap.',
    changelogEntry:
      '::changelog  2026-04-15  Included refused pre-call count alongside settled turn spend.',
    routedTokens: 236,
  },
];

export function OgPage() {
  const [selectedId, setSelectedId] = useState<string>('weekly-summary');

  const activeQuery = SAMPLE_QUERIES.find((item) => item.id === selectedId) ?? SAMPLE_QUERIES[0];

  if (!activeQuery) {
    return null;
  }

  const routedWidthPct = Math.max(1.5, (activeQuery.routedTokens / FULL_PROMPT_TOKENS) * 100);
  const activeSavings = (
    ((FULL_PROMPT_TOKENS - activeQuery.routedTokens) / FULL_PROMPT_TOKENS) *
    100
  ).toFixed(1);

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={`container ${styles.heroGrid}`}>
          <div>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowDot} aria-hidden="true" />
              <span>ObjectGraph (.og) skill format</span>
            </div>
            <h1 className={styles.title}>
              Skills that read like plain text and route like an index.
            </h1>
            <p className={styles.lead}>
              Instead of pasting every instruction into every turn, Hachi stores skills as
              structured .og text files. The router reads the compact ::index first, loads only the
              matched ::node, checks its ::assertion, and tracks edits in ::changelog.
            </p>
            <div className={styles.citationRow}>
              <span className={styles.citationTag}>arXiv 2604.27820</span>
              <span className={styles.citationTag}>uv run hachi skill benchmark</span>
            </div>
          </div>

          <SdfCoreCanvas />
        </div>
      </section>

      <section className={styles.section} aria-labelledby="og-router-heading">
        <div className="container">
          <div className={styles.sectionHead}>
            <h2 id="og-router-heading" className={styles.sectionTitle}>
              Interactive .og query router
            </h2>
            <p className={styles.sectionCopy}>
              Pick a sample request to trace how Hachi routes from ::index to a single ::node,
              verifies the ::assertion, and preserves history in ::changelog.
            </p>
          </div>

          <fieldset className={styles.queryTabs} aria-label="Sample queries">
            {SAMPLE_QUERIES.map((query) => (
              <Button
                key={query.id}
                size="sm"
                variant={activeQuery.id === query.id ? 'primary' : 'secondary'}
                aria-pressed={activeQuery.id === query.id}
                onClick={() => setSelectedId(query.id)}
              >
                {query.prompt}
              </Button>
            ))}
          </fieldset>

          <div className={styles.routerGrid}>
            <div className={styles.stageList}>
              <article className={`${styles.stageCard} ${styles.stageCardActive}`}>
                <div className={styles.stageHeader}>
                  <span className={styles.stageBadge}>::index</span>
                  <span className={styles.stageStep}>Step 1 · {activeQuery.file}</span>
                </div>
                <pre className={styles.stageCode}>{activeQuery.indexMatch}</pre>
                <p className={styles.stageNote}>
                  Matches intent against compact headings without loading unrelated skill bodies.
                </p>
              </article>

              <article className={`${styles.stageCard} ${styles.stageCardActive}`}>
                <div className={styles.stageHeader}>
                  <span className={styles.stageBadge}>::node</span>
                  <span className={styles.stageStep}>Step 2 · Matched procedure</span>
                </div>
                <pre className={styles.stageCode}>{activeQuery.nodeSnippet}</pre>
                <p className={styles.stageNote}>
                  Injects only the matched procedure block into the turn context.
                </p>
              </article>

              <article className={styles.stageCard}>
                <div className={styles.stageHeader}>
                  <span className={styles.stageBadge}>::assertion</span>
                  <span className={styles.stageStep}>Step 3 · Guardrail check</span>
                </div>
                <pre className={styles.stageCode}>{activeQuery.assertionRule}</pre>
                <p className={styles.stageNote}>
                  States the verifiable condition checked before returning or executing a tool.
                </p>
              </article>

              <article className={styles.stageCard}>
                <div className={styles.stageHeader}>
                  <span className={styles.stageBadge}>::changelog</span>
                  <span className={styles.stageStep}>Step 4 · Plain-text audit</span>
                </div>
                <pre className={styles.stageCode}>{activeQuery.changelogEntry}</pre>
                <p className={styles.stageNote}>
                  Records why the skill evolved so any reviewer can inspect changes in git.
                </p>
              </article>
            </div>

            <aside className={styles.benchmarkCard} aria-label="Token comparison benchmark">
              <div className={styles.benchmarkHeadline}>
                <h3 className={styles.benchmarkTitle}>Live token comparison</h3>
                <span className={styles.savingsBadge}>{BENCHMARK_SAVINGS_PCT} fewer tokens</span>
              </div>

              <div className={styles.calloutGrid}>
                <div className={styles.calloutTile}>
                  <span className={styles.calloutNumber}>{BENCHMARK_SAVINGS_PCT}</span>
                  <span className={styles.calloutLabel}>published reduction</span>
                </div>
                <div className={styles.calloutTile}>
                  <span className={styles.calloutNumber}>{BENCHMARK_ROUTED_TOKENS} tk</span>
                  <span className={styles.calloutLabel}>routed vs 16,000 tk</span>
                </div>
              </div>

              <div className={styles.barGroup}>
                <div className={styles.barMeta}>
                  <span className={styles.barLabel}>Full prompt baseline</span>
                  <span className={styles.barValue}>16,000 tk</span>
                </div>
                <div className={styles.barTrack}>
                  <div className={styles.barFillFull} style={{ width: '100%' }} />
                </div>
              </div>

              <div className={styles.barGroup}>
                <div className={styles.barMeta}>
                  <span className={styles.barLabel}>Selected routed query</span>
                  <span className={styles.barValue}>{activeQuery.routedTokens} tk</span>
                </div>
                <div className={styles.barTrack}>
                  <div
                    className={styles.barFillRouted}
                    style={{ width: `${routedWidthPct.toFixed(2)}%` }}
                  />
                </div>
              </div>

              <div className={styles.benchmarkFoot}>
                <p>
                  Selected query loads {activeQuery.routedTokens} tk instead of 16,000 tk (
                  {activeSavings}% reduction). Published benchmark: 16,000 tk full prompt vs 248 tk
                  routed ({BENCHMARK_SAVINGS_PCT} fewer tokens) in arXiv 2604.27820.
                </p>
                <div className={styles.commandLine}>uv run hachi skill benchmark</div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
