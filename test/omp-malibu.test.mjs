import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { buildModelsFromLive, FEATURED_MODELS, MALIBU_BASE_URL, renderModelsYaml } from "../src/catalog.mjs";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..");

test("models.yml includes Malibu provider config and featured models", () => {
  const yaml = readFileSync(join(rootDir, "models.yml"), "utf8");
  assert.match(yaml, /^providers:\n\s{2}malibu:/m);
  assert.ok(yaml.includes(`baseUrl: ${MALIBU_BASE_URL}`));
  assert.ok(yaml.includes("apiKey: MALIBU_API_KEY"));
  assert.ok(yaml.includes("type: openai-models-list"));
  for (const model of FEATURED_MODELS) {
    assert.ok(yaml.includes(JSON.stringify(model.id)), `Missing ${model.id}`);
  }
});

test("buildModelsFromLive maps aliases and excludes unavailable models", () => {
  const models = buildModelsFromLive(
    {
      data: [
        { id: "down/m", available: false, capabilities: { tools: true, context_length: 8192 } },
        {
          id: "Solstice-AI/GLM-5.3-Flash-UNCENSORED-mlx-oQ4e-DFlash2",
          aliases: ["zai-org/glm-5.3-flash-uncensored"],
          available: true,
          capabilities: { tools: true, vision: false, reasoning: true, context_length: 200000, max_output_tokens: 65536 },
        },
      ],
    },
    {
      rows: {
        "zai-org/glm-5.3-flash-uncensored": {
          prompt_rate_per_mtok: 96000,
          completion_rate_per_mtok: 320000,
          prompt_cache_hit_rate_per_mtok: 24000,
        },
      },
    }
  );
  assert.equal(models.length, 1);
  assert.equal(models[0].id, "zai-org/glm-5.3-flash-uncensored");
  assert.equal(models[0].cost.input, 0.096);
  const rendered = renderModelsYaml(models);
  assert.ok(rendered.includes("contextWindow: 200000"));
});
