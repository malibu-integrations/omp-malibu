# omp-malibu

Official [Malibu](https://malibu.tech) `models.yml` provider preset and live catalog sync helper for [omp (`oh-my-pi`)](https://github.com/can1357/oh-my-pi).

## Highlights

- **GLM 5.3 Flash Uncensored** (`zai-org/glm-5.3-flash-uncensored`): 1M free tokens/day, no card required.
- **DeepSeek V4.1 Flash** (`deepseek/deepseek-v4.1-flash`): $0.02/$0.12 PAYG per 1M tokens, or $0.014/$0.105 on Builder+ Malibu Plans (`Starter Plan`, `Builder Plan`, `Pro Plan`, `Max Plan`).
- **DeepSeek V4.1 Flash Uncensored** (`deepseek/deepseek-v4.1-flash-uncensored`): $0.12/$0.48 per 1M tokens, BasedBench #4 of 51 at 89% with 0 errors.
- **Gemini 4 Neon** (`google/gemini-4-neon`): $1.85/$9.25 per 1M tokens, 1M context, 38% below retail, zero 5h rolling caps.

## Setup

1. Mint an API key at [malibu.tech/console/keys](https://malibu.tech/console/keys) and export it:

```bash
export MALIBU_API_KEY="mp_..."
```

2. Copy [`models.yml`](models.yml) to `~/.omp/agent/models.yml` (or merge its `malibu` key into your existing `providers` map):

```bash
mkdir -p ~/.omp/agent
cp models.yml ~/.omp/agent/models.yml
```

3. Run `omp` and select any Malibu model:

```bash
omp models
omp --model malibu/deepseek/deepseek-v4.1-flash
```

Because `discovery.type` is set to `openai-models-list`, `omp` also discovers newly added models from `https://api.malibu.tech/v1/models`. To regenerate `models.yml` from the live catalog and rate card:

```bash
npm run sync
```

## Verify Locally

```bash
npm test
```

## Links

- Documentation: https://malibu.tech/docs
- Model Catalog: https://malibu.tech/models
- Live Rate Card: https://api.malibu.tech/v1/rate-card
