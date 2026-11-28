# API Cost Management & Optimization Policy

## Estimated Cost per 30-Second Video (Live Mode)

| Service | Model / Tier | Unit Cost | Units per Video | Estimated Cost (USD) |
| :--- | :--- | :--- | :--- | :--- |
| **OpenAI LLM** | GPT-4o | $2.50 / 1M input, $10 / 1M output | ~1,500 input + 600 output | ~$0.010 |
| **ElevenLabs TTS** | Multilingual v2 | $0.15 / 1k characters | ~250 Japanese characters | ~$0.038 |
| **OpenAI Image** | DALL-E 3 (HD/Std) | $0.040 / image | 3~4 scene visuals | ~$0.120 ~ $0.160 |
| **BGM & SFX** | Local Procedural / Royalty-Free | $0.00 | Local synthesis | $0.000 |
| **Total per Video** | - | - | - | **~$0.17 ~ $0.21** |

## Optimization Policies
1. **Sha256 Caching**:
   - Cache LLM script output by hash of news article content.
   - Cache TTS audio output by hash of Japanese sentence text.
   - Cache images by visual prompt hash.
2. **Selective Scene Regeneration**:
   - If user edits only scene 2 subtitle, regenerate only scene 2 TTS and preserve hook/ending.
3. **Budget Caps**:
   - Set monthly hard cap in `.env` (e.g. `MAX_MONTHLY_BUDGET_USD=50.0`).
   - Abort pipeline if daily usage exceeds 80% of allotted budget.
4. **Mock Mode for Development & QA**:
   - Always run `npm test` and CI pipeline using `--mock` to incur $0 cost.
