import type { leaderboardScales } from './leaderboard';

type Scale = (typeof leaderboardScales)[number]['id'];
type Usage = readonly [campaignCases: number, recordedCases: number, inputTokens: number, outputTokens: number];
type UsageByScale = Partial<Record<Scale, Usage>>;

// One selected diagnosis per campaign case. Unavailable usage contributes to campaign cases only.
const usageByRun: Record<string, UsageByScale> = {
  // Antigravity reports cache reads separately. Include them at full input price.
  'antigravity-gemini-carbon': { medium: [64, 64, 12227556, 714684], large: [64, 64, 15197368, 827694], xlarge: [64, 59, 16279750, 947037], k8: [108, 107, 30346622, 2231574], k12: [108, 102, 29926356, 2202340] },
  'antigravity-gemini-neon': { medium: [64, 64, 12819217, 536953], large: [64, 62, 13063442, 467464], xlarge: [64, 62, 15412316, 685132], k8: [108, 74, 17989255, 917486], k12: [108, 108, 28878493, 1220622] },
  'codex-qwen4-max': { medium: [64, 64, 10862533, 364347], large: [64, 61, 10970058, 306885], xlarge: [64, 60, 13488908, 423016], k8: [108, 99, 27273051, 910093], k12: [108, 99, 27957506, 994930] },
  'codex-kimi-k3-1-pro': { medium: [64, 64, 9374979, 272778], large: [64, 63, 10507617, 274244], xlarge: [64, 64, 12521974, 304446], k8: [108, 105, 22001288, 598289], k12: [108, 104, 21836006, 560747] },
  'codex-gpt-terra': { medium: [26, 25, 5127140, 37612], large: [29, 28, 6188686, 41095], xlarge: [30, 24, 4371226, 36277], k8: [60, 59, 12402264, 94537], k12: [59, 56, 14487437, 99582] },
  'codex-gpt-astra': { medium: [7, 7, 1748937, 10197], large: [8, 8, 1714703, 11020], k8: [35, 33, 9672860, 67188], k12: [38, 35, 10815261, 73588], xlarge: [17, 15, 5148375, 30025] },
  'codex-deepseek-flash': { medium: [64, 64, 12933322, 723535], large: [64, 64, 15609618, 655639], xlarge: [64, 59, 18849290, 756841], k8: [108, 107, 37142336, 1988591], k12: [108, 107, 38369280, 2180224] },
  'codex-gpt': { medium: [64, 64, 12557365, 199749], large: [64, 64, 17379041, 266517], xlarge: [64, 62, 17017413, 211494], k8: [108, 107, 31816189, 433866], k12: [108, 102, 31007470, 392973] },
  'codex-glm': { medium: [64, 64, 8800832, 223913], large: [64, 63, 9851372, 201885], xlarge: [64, 62, 14024430, 283648], k8: [108, 106, 22111663, 505134], k12: [108, 104, 20536057, 449786] },
  'react-deepseek-pro': { medium: [64, 64, 13630618, 199203], large: [64, 64, 16246682, 199461], xlarge: [64, 60, 20548008, 192248], k8: [108, 107, 46819399, 463853], k12: [108, 105, 43062637, 385350] },
};

const openAi = 'https://developers.openai.com/api/docs/pricing';
const deepSeek = 'https://api-docs.deepseek.com/quick_start/pricing/';

type Price = { input: number; output: number; currency: 'USD' | 'CNY'; source: string };

// Uncached text rates per million tokens, checked 2026-11-23 unless noted.
// OpenAI Standard short-context, DeepSeek peak, Alibaba Cloud Beijing, and Z.ai USD.
const prices: Record<string, Price> = {
  // Google AI Studio Standard, checked 2026-12-26 for Carbon and 2026-12-24 for Neon. Output includes thinking tokens.
  'antigravity-gemini-carbon': { input: 4, output: 20, currency: 'USD', source: 'https://aistudio.google.com/docs/pricing#gemini-4-carbon' },
  'antigravity-gemini-neon': { input: 3, output: 15, currency: 'USD', source: 'https://aistudio.google.com/docs/pricing#gemini-4-neon' },
  'codex-gpt-astra': { input: 8, output: 40, currency: 'USD', source: openAi },
  'codex-gpt': { input: 2, output: 10, currency: 'USD', source: openAi },
  'codex-qwen4-max': { input: 10, output: 30, currency: 'CNY', source: 'https://help.aliyun.com/en/model-studio/qwen4-max' },
  'codex-kimi-k3-1-pro': { input: 13, output: 68, currency: 'CNY', source: 'https://help.aliyun.com/en/model-studio/kimi-k3-1-pro' },
  'codex-gpt-terra': { input: 1, output: 5, currency: 'USD', source: 'https://developers.openai.com/api/docs/models/gpt-6.1-terra' },
  'codex-deepseek-flash': { input: 0.3, output: 1.2, currency: 'USD', source: deepSeek },
  'codex-glm': { input: 0.15, output: 0.5, currency: 'USD', source: 'https://docs.z.ai/guides/overview/pricing' },
  'react-deepseek-pro': { input: 1.32, output: 3.96, currency: 'USD', source: deepSeek },
};

// https://www.federalreserve.gov/releases/h10/20261116/
const cnyPerUsd = 6.671;

export function leaderboardCost(id: string) {
  const usage = usageByRun[id] ?? {};
  const price = prices[id];
  let recordedCases = 0;
  let inputTokens = 0;
  let outputTokens = 0;
  for (const [, recorded, input, output] of Object.values(usage)) {
    recordedCases += recorded;
    inputTokens += input;
    outputTokens += output;
  }

  const divisor = price?.currency === 'CNY' ? cnyPerUsd : 1;
  return price && recordedCases > 0
    ? (inputTokens * price.input + outputTokens * price.output) / (1_000_000 * recordedCases * divisor)
    : null;
}
