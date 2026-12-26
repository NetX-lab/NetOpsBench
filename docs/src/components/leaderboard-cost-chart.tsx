import { useState } from 'react';

import { leaderboardCost } from '@/lib/leaderboard-cost';
import { formatLeaderboardScore, leaderboardProviderColors, leaderboardScore, rankLeaderboard } from '@/lib/leaderboard';

import { LeaderboardModelName } from './leaderboard-model-name';
import styles from './leaderboard-cost-chart.module.css';

type Anchor = 'top-left' | 'top-right' | 'right' | 'bottom-right' | 'bottom-left';

const modelColors: Record<string, string> = {
  'codex-gpt-astra': '#0f172a',
  'codex-gpt': '#0f766e',
  'claude-code-opus-5-5': '#c2410c',
  'antigravity-gemini-carbon': '#4338ca',
  'antigravity-gemini-neon': '#7c3aed',
  'codex-kimi-k3-1-pro': '#9f1239',
  'codex-qwen4-max': '#ea580c',
  'codex-gpt-terra': '#0284c7',
  'react-deepseek-pro': '#b91c1c',
  'codex-deepseek-flash': '#2563eb',
  'codex-glm': '#475569',
};

const harnessLegendColor: Record<string, string> = {
  Codex: '#334155',
  'Claude Code': '#c2410c',
  Antigravity: '#7c3aed',
  ReAct: '#b91c1c',
};

const labelAnchors: Record<string, Anchor> = {
  'codex-gpt-astra': 'top-right',
  'antigravity-gemini-carbon': 'top-left',
  'codex-gpt': 'top-left',
  'claude-code-opus-5-5': 'right',
  'antigravity-gemini-neon': 'bottom-right',
  'codex-qwen4-max': 'top-left',
  'codex-kimi-k3-1-pro': 'bottom-left',
  'codex-gpt-terra': 'top-left',
  'codex-deepseek-flash': 'top-left',
  'react-deepseek-pro': 'bottom-right',
  'codex-glm': 'bottom-right',
};

const runs = rankLeaderboard('overall').map((entry) => ({
  ...entry,
  mean: leaderboardCost(entry.id),
  score: leaderboardScore(entry, 'overall'),
}));

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 4,
});

function formatCompactCost(cost: number) {
  return cost < 0.1 ? `$${cost.toFixed(3)}` : `$${cost.toFixed(2)}`;
}

function formatAxisCost(cost: number) {
  return cost < 1 ? `$${cost.toFixed(2)}` : `$${cost.toFixed(0)}`;
}

const pricedRuns = runs.flatMap((run) => (run.mean !== null && run.mean > 0 ? [{ ...run, mean: run.mean }] : []));
const costs = pricedRuns.map(({ mean }) => mean);
const scorePercents = pricedRuns.map(({ score }) => score * 100);
const minCost = costs.length ? Math.min(...costs) : 0.03;
const maxCost = costs.length ? Math.max(...costs) : 3;
const costSpan = costs.length > 1 ? Math.round(maxCost / minCost) : 1;

// Leave room above the best score for the two-line endpoint label.
const minScorePct = scorePercents.length ? Math.min(...scorePercents) : 40;
const maxScorePct = scorePercents.length ? Math.max(...scorePercents) : 85;
const yTickMin = Math.max(0, Math.floor((minScorePct - 4) / 10) * 10);
const yTickMax = Math.min(100, Math.floor((maxScorePct + 4) / 10) * 10);
const yMin = Math.max(0, yTickMin - 3);
const yMax = Math.min(100, Math.max(maxScorePct + 8.5, yTickMax + 8.5));
const scoreTicks: number[] = [];
for (let tick = yTickMax; tick >= yTickMin; tick -= 10) {
  scoreTicks.push(tick);
}

// Logarithmic cost axis.
const xMin = Math.min(minCost * 0.65, 0.022);
const xMax = Math.max(maxCost * 1.85, 4.6);
const candidateTicks = [0.01, 0.02, 0.03, 0.05, 0.1, 0.2, 0.5, 1, 2, 4, 8, 10];
const costTicks = candidateTicks.filter((tick) => tick >= xMin * 1.15 && tick <= xMax * 0.96);
const logLow = Math.log10(xMin);
const logSpan = Math.log10(xMax) - logLow;

const costX = (cost: number) => (100 * (Math.log10(cost) - logLow)) / logSpan;
const scoreY = (score: number) => (100 * (yMax - score * 100)) / (yMax - yMin);

const rawPoints = pricedRuns.map((run) => ({
  ...run,
  color: modelColors[run.id] ?? leaderboardProviderColors[run.provider],
  x: costX(run.mean),
  y: scoreY(run.score),
}));

// Compute empirical Pareto frontier (ascending cost, strictly increasing score).
const frontier = [...rawPoints]
  .sort((a, b) => a.mean - b.mean || b.score - a.score)
  .reduce<typeof rawPoints>((acc, point) => {
    if (acc.length === 0 || point.score > acc[acc.length - 1].score + 1e-9) {
      acc.push(point);
    }
    return acc;
  }, []);
const frontierIds = new Set(frontier.map((point) => point.id));

const points = rawPoints.map((point) => {
  const costText = formatCompactCost(point.mean);
  const scoreText = `${(point.score * 100).toFixed(1)}%`;
  let line1 = point.model;
  let line2 = '';

  if (point.id === frontier[0]?.id || point.id === frontier[frontier.length - 1]?.id) {
    line2 = `(${costText}, ${scoreText})`;
  } else if (point.harness === 'ReAct') {
    line1 = `${point.model} (ReAct)`;
    line2 = `(${costText}, ${scoreText})`;
  } else if (point.id === 'codex-deepseek-flash') {
    line1 = 'DeepSeek V4.1';
    line2 = `Flash (${costText})`;
  } else if (point.id === 'codex-kimi-k3-1-pro') {
    line1 = 'Kimi K3.1';
    line2 = `Pro (${costText})`;
  } else {
    line1 = `${point.model} (${costText})`;
  }

  return {
    ...point,
    onFrontier: frontierIds.has(point.id),
    anchor: labelAnchors[point.id] ?? (point.x > 65 ? 'top-left' : 'bottom-right'),
    line1,
    line2,
  };
});

const frontierPolyline = frontier.map((point) => `${point.x.toFixed(2)},${point.y.toFixed(2)}`).join(' ');
const frontierLabelPos =
  frontier.length >= 2
    ? {
        x: (frontier[frontier.length - 2].x + frontier[frontier.length - 1].x) / 2,
        y: (frontier[frontier.length - 2].y + frontier[frontier.length - 1].y) / 2,
      }
    : null;

const activeHarnesses = [...new Set(points.map((point) => point.harness))];

function HarnessMarker({
  harness,
  color,
  size = 14,
}: {
  harness: string;
  color: string;
  size?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" className={styles.markerSvg}>
      {harness === 'Claude Code' ? (
        <polygon points="8,1.8 14.4,13.6 1.6,13.6" fill={color} stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
      ) : harness === 'Antigravity' ? (
        <polygon points="8,1.6 14.4,8 8,14.4 1.6,8" fill={color} stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
      ) : harness === 'ReAct' ? (
        <rect x="2.6" y="2.6" width="10.8" height="10.8" rx="1.2" fill={color} stroke="#ffffff" strokeWidth="1.5" />
      ) : (
        <circle cx="8" cy="8" r="5.6" fill={color} stroke="#ffffff" strokeWidth="1.5" />
      )}
    </svg>
  );
}

export function LeaderboardCostChart() {
  const [activeId, setActiveId] = useState(points[0]?.id);
  const active = points.find(({ id }) => id === activeId);

  return (
    <section className={styles.section} aria-labelledby="leaderboard-cost-title">
      <div className={styles.header}>
        <h3 id="leaderboard-cost-title">Diagnosis Score vs. Cost</h3>
        {costSpan > 1 && <span className={styles.spanBadge}>{costSpan}&times; cost span</span>}
      </div>
      <p className={styles.note}>
        Costs use recorded token usage and public API rates without cache discounts. The dashed line connects models on the Pareto frontier.
      </p>
      {points.length > 0 && (
        <>
          <div className={styles.chart}>
            <div className={styles.axisTitle}>Overall diagnosis score (%)</div>
            <div className={styles.plotArea}>
              <div className={styles.plot} role="group" aria-label="Diagnosis score and cost Pareto frontier by model and harness">
                {scoreTicks.map((tick) => (
                  <div
                    key={tick}
                    className={styles.horizontal}
                    style={{ top: `${scoreY(tick / 100)}%` }}
                    aria-hidden="true"
                  >
                    <span>{tick}%</span>
                  </div>
                ))}
                {costTicks.map((tick, index) => (
                  <div
                    key={tick}
                    className={styles.vertical}
                    data-alternate={index % 2 === 1}
                    style={{ left: `${costX(tick)}%` }}
                    aria-hidden="true"
                  >
                    <span>{formatAxisCost(tick)}</span>
                  </div>
                ))}

                {frontier.length >= 2 && (
                  <svg className={styles.frontierSvg} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    <polyline
                      points={frontierPolyline}
                      fill="none"
                      stroke="#0f766e"
                      strokeWidth="2.2"
                      strokeDasharray="6 4"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                )}

                {frontierLabelPos && (
                  <span
                    className={styles.frontierLabel}
                    style={{ left: `${frontierLabelPos.x}%`, top: `${frontierLabelPos.y}%` }}
                    aria-hidden="true"
                  >
                    Pareto Frontier
                  </span>
                )}

                {points.map((run) => (
                  <span
                    key={`${run.id}-label`}
                    className={styles.label}
                    data-anchor={run.anchor}
                    data-frontier={run.onFrontier}
                    style={{ left: `${run.x}%`, top: `${run.y}%`, color: run.color }}
                    aria-hidden="true"
                  >
                    <span>{run.line1}</span>
                    {run.line2 && <span>{run.line2}</span>}
                  </span>
                ))}

                {points.map((run) => (
                  <button
                    key={run.id}
                    type="button"
                    className={styles.point}
                    data-frontier={run.onFrontier}
                    aria-pressed={run.id === activeId}
                    aria-label={`${run.model}, ${run.harness}, ${usd.format(run.mean)} per run, ${formatLeaderboardScore(run.score)} overall${run.onFrontier ? ', on Pareto frontier' : ''}`}
                    onPointerEnter={(event) => {
                      if (event.pointerType === 'mouse') setActiveId(run.id);
                    }}
                    onFocus={() => setActiveId(run.id)}
                    onClick={() => setActiveId(run.id)}
                    style={{ left: `${run.x}%`, top: `${run.y}%` }}
                  >
                    <HarnessMarker harness={run.harness} color={run.color} size={run.onFrontier ? 15 : 14} />
                  </button>
                ))}
              </div>
              <div className={styles.legend} role="group" aria-label="Chart legend">
                {activeHarnesses.map((harness) => (
                  <div key={harness} className={styles.legendItem}>
                    <HarnessMarker harness={harness} color={harnessLegendColor[harness] ?? '#334155'} size={12} />
                    <span>{harness} Harness</span>
                  </div>
                ))}
                {frontier.length >= 2 && (
                  <div className={styles.legendItem}>
                    <svg width="18" height="10" viewBox="0 0 18 10" aria-hidden="true">
                      <line x1="0" y1="5" x2="18" y2="5" stroke="#0f766e" strokeWidth="2" strokeDasharray="4 2.5" />
                    </svg>
                    <span>Pareto Frontier</span>
                  </div>
                )}
              </div>
            </div>
            <div className={styles.xTitle}>Mean API cost per diagnosis run (US$, log scale)</div>
          </div>

          {active && (
            <p className={styles.readout} aria-label="Selected model cost" aria-live="polite">
              <strong>
                <LeaderboardModelName model={active.model} provider={active.provider} /> &middot; {active.harness}
              </strong>
              <select aria-label="Select model and harness" value={active.id}
                onChange={(event) => setActiveId(event.target.value)}>
                {points.map(({ id, model, harness }) => (
                  <option key={id} value={id}>{model} · {harness}</option>
                ))}
              </select>
              <span>{formatLeaderboardScore(active.score)} overall</span>
              <span>{usd.format(active.mean)} / run</span>
              {active.onFrontier && <span className={styles.frontierPill}>Pareto frontier</span>}
            </p>
          )}
        </>
      )}
    </section>
  );
}
