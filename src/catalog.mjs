export const MALIBU_BASE_URL = "https://api.malibu.tech/v1";

export const FEATURED_MODELS = [
  {
    id: "zai-org/glm-5.3-flash-uncensored",
    name: "GLM 5.3 Flash Uncensored",
    reasoning: true,
    input: ["text"],
    cost: { input: 0.096, output: 0.32, cacheRead: 0.024, cacheWrite: 0 },
    contextWindow: 200000,
    maxTokens: 65536,
  },
  {
    id: "deepseek/deepseek-v4.1-flash",
    name: "DeepSeek V4.1 Flash",
    reasoning: true,
    input: ["text", "image"],
    cost: { input: 0.02, output: 0.12, cacheRead: 0.004, cacheWrite: 0 },
    contextWindow: 1048576,
    maxTokens: 131072,
  },
  {
    id: "deepseek/deepseek-v4.1-flash-uncensored",
    name: "DeepSeek V4.1 Flash Uncensored",
    reasoning: true,
    input: ["text", "image"],
    cost: { input: 0.12, output: 0.48, cacheRead: 0.03, cacheWrite: 0 },
    contextWindow: 1048576,
    maxTokens: 131072,
  },
  {
    id: "deepseek/deepseek-v4.1-flash-uncensored-tee",
    name: "DeepSeek V4.1 Flash Uncensored TEE",
    reasoning: true,
    input: ["text", "image"],
    cost: { input: 0.29, output: 1.19, cacheRead: 0.029, cacheWrite: 0 },
    contextWindow: 1048576,
    maxTokens: 131072,
  },
  {
    id: "google/gemini-4-neon",
    name: "Gemini 4 Neon",
    reasoning: true,
    input: ["text", "image"],
    cost: { input: 1.85, output: 9.25, cacheRead: 0.12, cacheWrite: 0 },
    contextWindow: 1000000,
    maxTokens: 65536,
  },
  {
    id: "anthropic/claude-opus-5.5",
    name: "Claude Opus 5.5",
    reasoning: true,
    input: ["text", "image"],
    cost: { input: 2.1, output: 10.5, cacheRead: 0.1, cacheWrite: 0 },
    contextWindow: 200000,
    maxTokens: 64000,
  },
  {
    id: "anthropic/claude-sonnet-5.5",
    name: "Claude Sonnet 5.5",
    reasoning: true,
    input: ["text", "image"],
    cost: { input: 1.2, output: 6.0, cacheRead: 0.07, cacheWrite: 0 },
    contextWindow: 200000,
    maxTokens: 64000,
  },
  {
    id: "anthropic/claude-fable-5.2",
    name: "Claude Fable 5.2",
    reasoning: true,
    input: ["text", "image"],
    cost: { input: 4.25, output: 21.25, cacheRead: 0.11, cacheWrite: 0 },
    contextWindow: 200000,
    maxTokens: 64000,
  },
  {
    id: "openai/gpt-6.2-astra",
    name: "GPT-6.2 Astra",
    reasoning: true,
    input: ["text", "image"],
    cost: { input: 3.99, output: 19.99, cacheRead: 0.29, cacheWrite: 0 },
    contextWindow: 400000,
    maxTokens: 128000,
  },
  {
    id: "moonshotai/kimi-k3.1-pro-uncensored",
    name: "Kimi K3.1 Pro Uncensored",
    reasoning: true,
    input: ["text", "image"],
    cost: { input: 0.4, output: 1.6, cacheRead: 0.1, cacheWrite: 0 },
    contextWindow: 1048576,
    maxTokens: 131072,
  },
  {
    id: "zai-org/glm-5.3-uncensored",
    name: "GLM 5.3 Uncensored",
    reasoning: true,
    input: ["text"],
    cost: { input: 0.4, output: 1.6, cacheRead: 0.1, cacheWrite: 0 },
    contextWindow: 1048576,
    maxTokens: 131072,
  },
  {
    id: "qwen/qwen-4-35b-a3b-uncensored",
    name: "Qwen 4 35B A3B Uncensored",
    reasoning: true,
    input: ["text", "image"],
    cost: { input: 0.12, output: 0.72, cacheRead: 0.03, cacheWrite: 0 },
    contextWindow: 1048576,
    maxTokens: 131072,
  },
];

const FEATURED_BY_ID = new Map(FEATURED_MODELS.map((m) => [m.id, m]));

function normalizeLiveId(entry) {
  const aliases = Array.isArray(entry.aliases) ? entry.aliases : [];
  if (aliases.includes("zai-org/glm-5.3-flash-uncensored")) {
    return "zai-org/glm-5.3-flash-uncensored";
  }
  return entry.id;
}

function lookupRate(rateRows, modelId, entry) {
  for (const key of [modelId, entry.id, ...(entry.aliases ?? [])]) {
    if (rateRows[key]) return rateRows[key];
    const bare = key.includes("/") ? key.split("/").slice(1).join("/") : key;
    if (rateRows[bare]) return rateRows[bare];
  }
  return null;
}

// Routed models are priced in the merged rate-card view (signed rows plus
// routed rows). Read it first and fall back to the plain signed card; resolve
// to {} when neither answers with rows.
export async function fetchRateCard(fetchImpl = fetch, init = undefined) {
  for (const path of ["/rate-card?include_routed=1", "/rate-card"]) {
    try {
      const res = await fetchImpl(`${MALIBU_BASE_URL}${path}`, init);
      if (!res.ok) continue;
      const json = await res.json();
      if (json && json.rows && typeof json.rows === "object") return json;
    } catch {
      // try the next source
    }
  }
  return {};
}

export function buildModelsFromLive(modelsPayload, rateCardPayload = {}) {
  const rows = Array.isArray(modelsPayload?.data) ? modelsPayload.data : [];
  const rateRows = rateCardPayload?.rows ?? {};
  const byId = new Map();

  for (const entry of rows) {
    if (!entry?.id || entry.available === false) continue;
    const caps = entry.capabilities ?? {};
    if (caps.tools === false) continue;

    const id = normalizeLiveId(entry);
    if (byId.has(id)) continue;

    const preset = FEATURED_BY_ID.get(id);
    const rate = lookupRate(rateRows, id, entry);
    byId.set(id, {
      id,
      name: preset?.name ?? id,
      reasoning: Boolean(caps.reasoning),
      input: caps.vision ? ["text", "image"] : ["text"],
      cost: {
        input: rate ? rate.prompt_rate_per_mtok / 1e6 : preset?.cost.input ?? 0,
        output: rate ? rate.completion_rate_per_mtok / 1e6 : preset?.cost.output ?? 0,
        cacheRead: rate ? rate.prompt_cache_hit_rate_per_mtok / 1e6 : preset?.cost.cacheRead ?? 0,
        cacheWrite: 0,
      },
      contextWindow: caps.context_length ?? entry.context_length ?? preset?.contextWindow ?? 131072,
      maxTokens: caps.max_output_tokens ?? preset?.maxTokens ?? 16384,
    });
  }

  const ordered = [];
  for (const preset of FEATURED_MODELS) {
    if (byId.has(preset.id)) {
      ordered.push(byId.get(preset.id));
      byId.delete(preset.id);
    }
  }
  for (const rest of byId.values()) {
    ordered.push(rest);
  }
  return ordered;
}

export function renderModelsYaml(models = FEATURED_MODELS) {
  const lines = [
    "# Malibu provider preset for oh-my-pi (omp)",
    "# Copy to ~/.omp/agent/models.yml and set MALIBU_API_KEY.",
    "providers:",
    "  malibu:",
    `    baseUrl: ${MALIBU_BASE_URL}`,
    "    apiKey: MALIBU_API_KEY",
    "    api: openai-completions",
    "    authHeader: true",
    "    auth: apiKey",
    "    discovery:",
    "      type: openai-models-list",
    "      timeoutMs: 10000",
    "    models:",
  ];
  for (const model of models) {
    lines.push(
      `      - id: ${JSON.stringify(model.id)}`,
      `        name: ${JSON.stringify(model.name)}`,
      "        api: openai-completions",
      `        reasoning: ${model.reasoning}`,
      `        input: [${model.input.join(", ")}]`,
      "        cost:",
      `          input: ${model.cost.input}`,
      `          output: ${model.cost.output}`,
      `          cacheRead: ${model.cost.cacheRead}`,
      `          cacheWrite: ${model.cost.cacheWrite}`,
      `        contextWindow: ${model.contextWindow}`,
      `        maxTokens: ${model.maxTokens}`,
      "        compat:",
      "          supportsStore: false",
      "          supportsDeveloperRole: false",
      "          supportsReasoningEffort: true",
      "          maxTokensField: max_tokens"
    );
  }
  return `${lines.join("\n")}\n`;
}
