import { useState } from 'react';
import { TelemetryCard } from '../../../components/ui/TelemetryCard';
import styles from './AudienceLensSection.module.css';
import { type LensVisualId, renderAudienceVisual } from './AudienceLensVisuals';

export type AudienceRole = 'everyone' | 'managers' | 'engineers';

interface LensCard {
  readonly index: string;
  readonly tag: string;
  readonly title: string;
  readonly body: string;
  readonly proof: string;
  readonly visualId: LensVisualId;
}

const AUDIENCE_ROLES: readonly AudienceRole[] = ['everyone', 'managers', 'engineers'];

const LENS_CONTENT: Record<AudienceRole, readonly LensCard[]> = {
  everyone: [
    {
      index: '01',
      tag: 'Daily tasks',
      title: 'Handle email, calendar, and notes in one place',
      body: 'Connect Gmail, Google Drive, Calendar, Notion, Slack, or WhatsApp and let Hachi draft summaries, sort updates, and keep watch.',
      proof: 'Runs on your computer · guided setup included',
      visualId: 'everyone-tasks',
    },
    {
      index: '02',
      tag: 'Clear approvals',
      title: 'Hachi asks in plain language before acting',
      body: 'Whenever a task touches files, sends messages, or runs commands, an approval card explains what Hachi wants to do and why.',
      proof: 'You click Allow once or Deny',
      visualId: 'everyone-approvals',
    },
    {
      index: '03',
      tag: 'No surprise bills',
      title: 'Set a spending limit once and relax',
      body: 'Pick a daily or session dollar budget. Hachi calculates maximum cost before each call and stops instead of crossing your cap.',
      proof: 'Always visible: spent $0.02 of $1.00',
      visualId: 'everyone-spend',
    },
  ],
  managers: [
    {
      index: '01',
      tag: 'Budget governance',
      title: 'Hard spending caps per turn, session, and day',
      body: 'Prevent runaway AI invoices with worst-case pre-call cost refusal, a daily spend ledger, and per-sender channel rate limits.',
      proof: 'Refuses over-cap calls before model invoke',
      visualId: 'managers-budget',
    },
    {
      index: '02',
      tag: 'Audit and review',
      title: 'Every learned procedure is a readable text file',
      body: 'Skills and memory live in plain-text .og files with version numbers and changelog entries so leaders can inspect changes in git.',
      proof: 'save_skill appends ::changelog, never overwrites',
      visualId: 'managers-audit',
    },
    {
      index: '03',
      tag: 'Local data privacy',
      title: 'Credentials stay in the OS keyring on your machine',
      body: 'Hachi runs single-tenant on local hardware behind localhost bearer-token auth and quarantines untrusted external text before memory writes.',
      proof: 'Apache-2.0 · zero multi-tenant cloud lock-in',
      visualId: 'managers-privacy',
    },
  ],
  engineers: [
    {
      index: '01',
      tag: 'ObjectGraph (.og)',
      title: '98.5% fewer prompt tokens via 30-token index routing',
      body: 'On the 72-node bundled corpus (about 16,000 tokens), routing a query loads 248 tokens and checks ::assertion preconditions before execution.',
      proof: 'Verify locally: uv run hachi skill benchmark',
      visualId: 'engineers-og',
    },
    {
      index: '02',
      tag: 'Layered engine',
      title: 'Synchronous core with CI-enforced module boundaries',
      body: 'Edges import the service layer, which imports the synchronous ExecutionLoop and guards. import-linter fails CI on any reverse import.',
      proof: 'PermissionGate · net_guard · memory_guard',
      visualId: 'engineers-layers',
    },
    {
      index: '03',
      tag: 'Open model stack',
      title: 'Bring Anthropic, OpenAI, OpenRouter, Gemini, or Ollama',
      body: 'Exposes an OpenAI-compatible /v1/chat/completions endpoint and connects MCP servers, REST .og adapters, and browser automation.',
      proof: 'arXiv 2604.27820 · spec v1.0 (CC BY 4.0)',
      visualId: 'engineers-stack',
    },
  ],
};

const ROLE_LABELS: Record<AudienceRole, string> = {
  everyone: 'For everyone',
  managers: 'For managers',
  engineers: 'For engineers',
};

function getCardSpanClass(idx: number): string {
  if (idx === 0) {
    return styles.cardPrimary ?? '';
  }
  if (idx === 1) {
    return styles.cardSecondary ?? '';
  }
  return styles.cardPanoramic ?? '';
}

export function AudienceLensSection() {
  const [role, setRole] = useState<AudienceRole>('everyone');
  const cards = LENS_CONTENT[role];

  return (
    <section className={styles.section} aria-labelledby="audience-heading">
      <div className="container">
        <div className={styles.header}>
          <div>
            <div className={styles.kicker}>{'02 // built for people, teams, and engineers'}</div>
            <h2 id="audience-heading" className={styles.title}>
              One local agent, clear guarantees at every level.
            </h2>
          </div>

          <div className={styles.switcher} role="tablist" aria-label="Audience perspective">
            {AUDIENCE_ROLES.map((nextRole) => {
              const isSelected = role === nextRole;
              return (
                <button
                  key={nextRole}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`${styles.switchBtn} ${isSelected ? styles.switchBtnActive : ''}`}
                  onClick={() => setRole(nextRole)}
                >
                  {ROLE_LABELS[nextRole]}
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.grid} role="tabpanel" aria-label={ROLE_LABELS[role]}>
          {cards.map((card, idx) => (
            <TelemetryCard
              key={card.title}
              index={card.index}
              tag={card.tag}
              title={card.title}
              visual={renderAudienceVisual(card.visualId)}
              footer={card.proof}
              isFeatured={idx === 0}
              className={getCardSpanClass(idx)}
            >
              <p className={styles.cardBody}>{card.body}</p>
            </TelemetryCard>
          ))}
        </div>
      </div>
    </section>
  );
}
