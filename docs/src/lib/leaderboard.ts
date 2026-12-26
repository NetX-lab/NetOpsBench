export const leaderboardScales = [
  { id: 'medium', label: 'Medium', cases: 64 },
  { id: 'large', label: 'Large', cases: 64 },
  { id: 'xlarge', label: 'XLarge', cases: 64 },
  { id: 'k8', label: 'Fat-tree k=8', cases: 108 },
  { id: 'k12', label: 'Fat-tree k=12', cases: 108 },
] as const;

type Scale = (typeof leaderboardScales)[number]['id'];
type Counts = readonly [full: number, half: number, zero: number, unscored?: number, assumedFull?: number];

// FrontierCS-inspired palette with distinct colors for adjacent providers.
export const leaderboardProviderColors = {
  openai: '#1f1f1f',
  anthropic: '#b95338',
  qwen: '#ff7018',
  kimi: '#a34d63',
  deepseek: '#2243e6',
  google: '#137b66',
  zai: '#667085',
} as const;

type Entry = {
  id: string;
  model: string;
  provider: keyof typeof leaderboardProviderColors;
  harness: string;
  paper?: { label: string; url: string };
  source: 'full-run' | 'subset';
  counts: Record<Scale, Counts>;
};

// Five-scale comparison snapshot, December 2026.
export const leaderboardEntries: readonly Entry[] = [
  {
    id: 'codex-gpt-astra',
    model: 'GPT-6.2-astra',
    provider: 'openai',
    harness: 'Codex',
    source: 'full-run',
    counts: { medium: [59, 1, 3, 1], large: [59, 0, 4, 1], xlarge: [51, 1, 5, 7],
      k8: [82, 0, 11, 15], k12: [76, 0, 20, 12] },
  },
  {
    id: 'antigravity-gemini-carbon',
    model: 'Gemini 4 Carbon',
    provider: 'google',
    harness: 'Antigravity',
    source: 'full-run',
    counts: { medium: [51, 11, 2], large: [47, 12, 5], xlarge: [46, 8, 5, 5],
      k8: [76, 16, 15, 1], k12: [76, 12, 14, 6] },
  },
  {
    id: 'codex-gpt',
    model: 'GPT-6.1-sol',
    provider: 'openai',
    harness: 'Codex',
    source: 'full-run',
    counts: { medium: [57, 4, 3], large: [56, 4, 4], xlarge: [47, 4, 9, 4],
      k8: [73, 2, 27, 6], k12: [70, 2, 25, 11] },
  },
  // Qwen4-Max and DeepSeek V4.1 Flash include rescored final replies with one valid diagnosis JSON.
  {
    id: 'codex-qwen4-max',
    model: 'Qwen4-Max',
    provider: 'qwen',
    harness: 'Codex',
    source: 'full-run',
    counts: { medium: [53, 2, 9], large: [47, 8, 9], xlarge: [40, 7, 15, 2],
      k8: [65, 5, 38], k12: [67, 5, 35, 1] },
  },
  // Includes 13 valid final diagnoses from turns completed after reconnecting.
  {
    id: 'codex-kimi-k3-1-pro',
    model: 'Kimi K3.1 Pro',
    provider: 'kimi',
    harness: 'Codex',
    source: 'full-run',
    counts: { medium: [42, 8, 14], large: [38, 3, 23], xlarge: [40, 9, 15],
      k8: [52, 7, 49], k12: [58, 5, 44, 1] },
  },
  {
    id: 'codex-gpt-terra',
    model: 'GPT-6.1-terra',
    provider: 'openai',
    harness: 'Codex',
    source: 'full-run',
    counts: { medium: [44, 4, 16], large: [37, 3, 24], xlarge: [42, 4, 16, 2],
      k8: [62, 3, 43], k12: [65, 0, 41, 2] },
  },
  {
    id: 'claude-code-opus-5-5',
    model: 'Claude Opus 5.5',
    provider: 'anthropic',
    harness: 'Claude Code',
    source: 'subset',
    counts: { medium: [18, 7, 4, 0, 35], large: [13, 15, 5, 0, 31], xlarge: [9, 10, 8, 3, 34],
      k8: [17, 16, 18, 9, 48], k12: [16, 13, 24, 6, 49] },
  },
  {
    id: 'codex-deepseek-flash',
    model: 'DeepSeek V4.1 Flash',
    provider: 'deepseek',
    harness: 'Codex',
    source: 'full-run',
    counts: { medium: [42, 7, 1, 14], large: [47, 1, 2, 14], xlarge: [39, 2, 3, 20],
      k8: [48, 5, 3, 52], k12: [48, 3, 6, 51] },
  },
  {
    id: 'antigravity-gemini-neon',
    model: 'Gemini 4 Neon',
    provider: 'google',
    harness: 'Antigravity',
    source: 'full-run',
    counts: { medium: [48, 9, 2, 5], large: [42, 4, 12, 6], xlarge: [44, 4, 6, 10],
      k8: [67, 5, 21, 15], k12: [63, 2, 23, 20] },
  },
  {
    id: 'codex-glm',
    model: 'GLM 5.3 Flash',
    provider: 'zai',
    harness: 'Codex',
    source: 'full-run',
    counts: { medium: [30, 5, 10, 19], large: [33, 7, 8, 16], xlarge: [35, 4, 9, 16],
      k8: [33, 8, 23, 44], k12: [38, 2, 26, 42] },
  },
  {
    id: 'react-deepseek-pro',
    model: 'DeepSeek V4 Pro',
    provider: 'deepseek',
    harness: 'ReAct',
    source: 'full-run',
    counts: { medium: [38, 12, 11, 3], large: [35, 15, 11, 3], xlarge: [34, 15, 8, 7],
      k8: [48, 24, 26, 10], k12: [49, 22, 29, 8] },
  },
];

export const leaderboardCaseCount = leaderboardScales.reduce((sum, scale) => sum + scale.cases, 0);

export function caseTotals([full, half, zero, unscored = 0, assumedFull = 0]: Counts) {
  return { points: full + half / 2 + assumedFull, cases: full + half + zero + unscored + assumedFull };
}

export type ScoreColumn = 'overall' | Scale;

export function leaderboardScore(entry: Entry, column: ScoreColumn): number {
  if (column !== 'overall') {
    const { points, cases } = caseTotals(entry.counts[column]);
    return points / cases;
  }
  const points = leaderboardScales.reduce((sum, { id }) => sum + caseTotals(entry.counts[id]).points, 0);
  return points / leaderboardCaseCount;
}

export const leaderboardColumns = [
  { id: 'overall', label: 'Overall', cases: leaderboardCaseCount },
  ...leaderboardScales,
] as const;

export function formatLeaderboardScore(score: number) {
  return `${(score * 100).toFixed(2)}%`;
}

export function rankLeaderboard(column: ScoreColumn, ascending = false) {
  return [...leaderboardEntries].sort((a, b) => {
    const difference = leaderboardScore(a, column) - leaderboardScore(b, column);
    return ascending ? difference : -difference;
  });
}
