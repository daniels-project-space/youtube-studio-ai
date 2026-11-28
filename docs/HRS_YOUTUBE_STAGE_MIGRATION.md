# YouTube Studio to Hyper Render Service handoffs

This file records the source integration and the limits of its verification. It does not claim that the current production deployment has the required HRS project binding or that a native render has run. H3 remains paused.

## Model stage handoffs

| Stage | YouTube Studio caller | HRS route and model | Request and output contract | Source status |
| --- | --- | --- | --- | --- |
| Narration | `narration_tts` through `synthNarration`; Qwen is selected with `ttsProvider: "qwen3"` and `qwenHrs` | Project environment/job API, `qwen3-tts` | Sends sanitized text, pinned speaker, language, delivery instruction and seed. The client binds the job to the current HRS project, checks the returned model, idempotency key, generation and project R2 destination, verifies output size and SHA-256, then transcodes the verified WAV for Studio's MP3 path and records the HRS source receipt. | Adapter and tests exist. **Provider selection is conditional:** `normalizeTtsProvider` defaults to Fish when no provider is set, so a YouTube channel must explicitly select Qwen3 for this HRS path. |
| Music | `music` manifest from `createHyperYuE2MusicManifest` in `src/trigger/blocks/yue2Music.ts` | Project environment/job API, `yue2` | Requires the current run's accepted, scored YuE arrangement and execution authority. Sends style/prompt, lyrics, optional ABC and seed. It verifies the HRS FLAC receipt and hash, decodes to the Studio WAV candidate, and saves immutable run-scoped evidence. | Adapter and tests exist. It runs only when the sealed music plan selects `providerPreference: "yue2"`. Its candidate is still `productionApproved: false`; audition and production review remain separate gates. |
| Scene stills | `keyframes` in `src/trigger/blocks/lofiBlocks.ts` | Project environment/job API, `ernie-image-turbo` | Sends the completed scene prompt. The client requires an HRS project receipt for a 1024×1024 PNG; Studio keeps the square source intact, places it on a blurred 16:9 canvas, and verifies the composed PNG in the YouTube project's R2 bucket. | Adapter and tests exist for the lofi keyframe path. The generic HRS request is prompt-only; other visual modules that need image references or different composition profiles must not be redirected without a matching contract. |
| Thumbnail | `thumbnail_gen` in `src/trigger/blocks/intelligenceBlocks.ts` and `genThumb` in `src/trigger/planWeekAhead.ts` | Separate HRS YouTube thumbnail API, fixed Google Gemini Nano Banana Pro (`gemini-3-pro-image`) | Sends project/video/revision identity, title, hook, hero subject, visual direction, overlay text, hero prop and creative direction. The API persists a project-scoped request/result and verified PNG receipt. It does **not** use the HRS GPU-job queue. Ambiguous provider outcomes are reconciled instead of blindly submitted again. | Client and routing tests exist. No paid thumbnail generation was run for this audit. |

## Shared project-job safeguards

`src/lib/hyperYoutubeStageClient.ts` resolves the HRS project and output binding from `/api/v1/projects/self`. Each GPU stage submits a project-scoped environment/job request, uses a stable idempotency key, checks that the returned project/model/output destination match, and verifies the downloaded object's byte count and SHA-256 against the HRS receipt before the caller can use it. The environment may be created or reused by HRS; a caller-supplied environment must match the requested model and project.

The thumbnails use `src/lib/hyperThumbnailClient.ts` and the dedicated `/youtube/thumbnails` endpoint. That route is a hosted Nano Banana Pro call and has its own idempotent candidate receipt. It must remain separate from ERNIE stills and from the GPU queue.

## Verification and remaining production checks

The following local contract tests passed without GPU allocation or paid API generation:

- `hyperYoutubeStageClient.test.ts`
- `hyperYoutubeQwenTts.test.ts`
- `hyperYoutubeYue.test.ts`
- `hyperYoutubeStill.test.ts`
- `hyperYoutubeYueMusic.test.ts`
- `hyperThumbnailClient.test.ts`
- `nanoBananaThumbnailRouting.test.ts`
- `thumbnailChannelIdentity.test.ts`

These fixtures prove request construction, idempotent identity, project/model/output receipt checks and caller adapters. They do not prove native GPU output quality, live project-token configuration, deployed Trigger configuration, or that the currently aliased production release contains this branch. Before calling a stage production-ready, verify the deployed YouTube runtime has its HRS base URL and project credential, then run a user-authorized stage and confirm the output receipt in that project's R2 bucket. Do not test Nano Banana by generating a paid image without explicit authorization.

The live thumbnail route and all GPU stages are source-wired here, but production activation and real outputs are not established by these local tests. H3 remains paused and is not part of these handoffs.
