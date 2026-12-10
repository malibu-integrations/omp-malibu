import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildModelsFromLive, FEATURED_MODELS, MALIBU_BASE_URL, renderModelsYaml } from "../src/catalog.mjs";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..");

async function fetchModels() {
  try {
    const [modelsRes, rateRes] = await Promise.all([
      fetch(`${MALIBU_BASE_URL}/models`, { signal: AbortSignal.timeout(8000) }),
      fetch(`${MALIBU_BASE_URL}/rate-card`, { signal: AbortSignal.timeout(8000) }),
    ]);
    if (!modelsRes.ok) return FEATURED_MODELS;
    const modelsJson = await modelsRes.json();
    const rateJson = rateRes.ok ? await rateRes.json() : {};
    const parsed = buildModelsFromLive(modelsJson, rateJson);
    return parsed.length > 0 ? parsed : FEATURED_MODELS;
  } catch {
    return FEATURED_MODELS;
  }
}

const models = await fetchModels();
const outPath = join(rootDir, "models.yml");
writeFileSync(outPath, renderModelsYaml(models), "utf8");
console.log(`Wrote ${models.length} Malibu models to ${outPath}`);
