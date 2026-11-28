/**
 * Shared non-Google planning and creator-foundation contract for narrated
 * formats.  It is deliberately an admission description, not another text
 * generator: Topiccraft/Scriptcraft already own the executable OpenRouter
 * Gemini 3.7 Flash route.  This layer makes the common route and each format's non-negotiable
 * editorial shape inspectable before a family is admitted.
 */
import {
  resolveChannelOutputFormat,
  YOUTUBE_OUTPUT_FORMATS,
  type YoutubeOutputFormatId,
} from "./channelOutputFormat";

export const NON_GEMINI_NARRATED_FOUNDATION_VERSION = "non-gemini-narrated-foundation/v1" as const;

export type NarratedFoundationFamily = "narrated_stock" | "sleep" | "shorts";

export interface NarratedFoundationPipelineEntry {
  readonly block: string;
  readonly params?: Readonly<Record<string, unknown>>;
}

export interface NarratedPlanningFoundation {
  readonly version: typeof NON_GEMINI_NARRATED_FOUNDATION_VERSION;
  readonly family: NarratedFoundationFamily;
  readonly plannerId: string;
  readonly plannerBlock: "topic_select";
  readonly provenance: string;
  /**
   * Demand evidence is not automatically a factual-claim citation. Formats
   * that make source-bound claims must add their own typed ledger on top of
   * this foundation rather than treating a topic bet as proof.
   */
  readonly sourcePolicy: string;
  /** Upload always begins as a private draft; release is independently gated. */
  readonly publishingPolicy: string;
  readonly requiredEntries: readonly NarratedFoundationPipelineEntry[];
  readonly forbiddenGeminiBlocks: readonly string[];
  readonly inception: Readonly<{
    id: string;
    provenance: string;
    coveredStages: readonly string[];
  }>;
}

const COMMON_REQUIRED_ENTRIES = Object.freeze([
  { block: "competitor_research" },
  { block: "topic_select" },
  { block: "director_brief" },
  { block: "dp_brief" },
  { block: "editor_brief" },
  { block: "composer_brief" },
  { block: "critic_spec" },
  { block: "script_gen" },
  { block: "qa_script" },
  { block: "originality_gate" },
  { block: "compliance_check" },
  { block: "narration_tts" },
  { block: "story_spine" },
  { block: "stock_footage" },
  { block: "entity_imagery" },
  { block: "music" },
  { block: "intro_card" },
  { block: "timeline_assemble" },
  { block: "length_check" },
  { block: "captions" },
  { block: "metadata" },
  // The one sealed Nano Banana exception is the receipt-bound thumbnail block.
  { block: "thumbnail_gen" },
  { block: "qa_visual" },
  { block: "upload_draft" },
] as const satisfies readonly NarratedFoundationPipelineEntry[]);

const COMMON_FORBIDDEN_GEMINI_BLOCKS = Object.freeze([
  "motion_comic",
  "documotion_short",
  "whiteboard_scribe",
  "lore_short",
] as const);

const COMMON_SOURCE_POLICY =
  "Topiccraft requires a verified demand/freshness evidence packet for every automatic topic bet. " +
  "That packet is planning evidence, not a substitute for a source-bound factual-claim ledger.";

const COMMON_PUBLISHING_POLICY =
  "upload_draft is mandatory and starts private; public or scheduled release requires a separate channel-policy authorization.";

const COMMON_INCEPTION_STAGES = Object.freeze([
  "metadata-only-niche-research",
  "openrouter-gemini-3-7-flash-positioning-style-dna-show-bible",
  "provider-metadata-voice-selection-and-local-cold-open",
  "novita-channel-art-and-non-google-vision-qa",
  "non-google-starter-topics-and-sealed-thumbnail-slate",
  "draft-only-publication-state",
] as const);

function foundation(args: Omit<NarratedPlanningFoundation, "version">): NarratedPlanningFoundation {
  return Object.freeze({ version: NON_GEMINI_NARRATED_FOUNDATION_VERSION, ...args });
}

/**
 * The family-specific entries are intentionally small. They prevent a generic
 * narrated essay from being relabelled as a guided session or a vertical Short
 * solely by changing its family field.
 */
export const NON_GEMINI_NARRATED_FOUNDATIONS: Readonly<
  Record<NarratedFoundationFamily, NarratedPlanningFoundation>
> = Object.freeze({
  narrated_stock: foundation({
    family: "narrated_stock",
    plannerId: "narrated-stock-openrouter-gemini-3-7-flash-story-spine/v1",
    plannerBlock: "topic_select",
    provenance:
      "non-Google Topiccraft research, OpenRouter Gemini 3.7 Flash crew/script planning, local narration evidence, Story Spine assembly, and independent non-Google visual review; Nano Banana is sealed to thumbnail_gen only",
    sourcePolicy: COMMON_SOURCE_POLICY,
    publishingPolicy: COMMON_PUBLISHING_POLICY,
    requiredEntries: COMMON_REQUIRED_ENTRIES,
    forbiddenGeminiBlocks: COMMON_FORBIDDEN_GEMINI_BLOCKS,
    inception: {
      id: "narrated-stock-openrouter-gemini-3-7-flash-novita-inception/v1",
      provenance:
        "metadata-only YouTube research, OpenRouter Gemini 3.7 Flash positioning/Style DNA/Show Bible, deterministic ElevenLabs voice selection with local cold-open evidence, Novita channel art verified by non-Google vision, and a sealed Nano Banana thumbnail route",
      coveredStages: COMMON_INCEPTION_STAGES,
    },
  }),
  sleep: foundation({
    family: "sleep",
    plannerId: "guided-ambient-openrouter-gemini-3-7-flash-story-spine/v1",
    plannerBlock: "topic_select",
    provenance:
      "non-Google Topiccraft research, OpenRouter Gemini 3.7 Flash-guided original meditation writing, slow narration performance evidence, Story Spine assembly, and independent non-Google visual review; Nano Banana is sealed to thumbnail_gen only",
    sourcePolicy:
      `${COMMON_SOURCE_POLICY} Guided ambient episodes are original practice/narration rather than an automatically source-claimed factual format.`,
    publishingPolicy: COMMON_PUBLISHING_POLICY,
    requiredEntries: [
      ...COMMON_REQUIRED_ENTRIES,
      { block: "script_gen", params: { style: "meditation" } },
      { block: "narration_tts", params: { pace: "slow" } },
    ],
    forbiddenGeminiBlocks: COMMON_FORBIDDEN_GEMINI_BLOCKS,
    inception: {
      id: "guided-ambient-openrouter-gemini-3-7-flash-novita-inception/v1",
      provenance:
        "metadata-only YouTube research, OpenRouter Gemini 3.7 Flash positioning/Style DNA/Show Bible, deterministic voice selection with local cold-open evidence, Novita channel art verified by non-Google vision, and a sealed Nano Banana thumbnail route",
      coveredStages: COMMON_INCEPTION_STAGES,
    },
  }),
  shorts: foundation({
    family: "shorts",
    plannerId: "vertical-short-openrouter-gemini-3-7-flash-story-spine/v1",
    plannerBlock: "topic_select",
    provenance:
      "non-Google Topiccraft research, OpenRouter Gemini 3.7 Flash hook/script/critic loop, portrait Story Spine assembly, independent non-Google visual review, and a sealed Nano Banana thumbnail route",
    sourcePolicy:
      `${COMMON_SOURCE_POLICY} The admitted Short route is the original motivational/micro-lesson format; source-bound documentary claims remain a separate documentary-collage admission path.`,
    publishingPolicy: COMMON_PUBLISHING_POLICY,
    requiredEntries: [
      ...COMMON_REQUIRED_ENTRIES,
      { block: "script_gen", params: { style: "shorts" } },
      { block: "hook_craft" },
      { block: "story_spine", params: { targetShotSec: 4 } },
      { block: "stock_footage" },
      { block: "entity_imagery" },
      { block: "intro_card" },
      { block: "timeline_assemble", params: { captions: true } },
    ],
    forbiddenGeminiBlocks: COMMON_FORBIDDEN_GEMINI_BLOCKS,
    inception: {
      id: "vertical-short-openrouter-gemini-3-7-flash-novita-inception/v1",
      provenance:
        "metadata-only YouTube research, OpenRouter Gemini 3.7 Flash positioning/Style DNA/Show Bible, deterministic voice selection with local cold-open evidence, Novita channel art verified by non-Google vision, and a sealed Nano Banana thumbnail route",
      coveredStages: COMMON_INCEPTION_STAGES,
    },
  }),
});

export function narratedPlanningFoundation(
  family: string,
): NarratedPlanningFoundation | undefined {
  return NON_GEMINI_NARRATED_FOUNDATIONS[family as NarratedFoundationFamily];
}

function findEntry(
  pipeline: readonly NarratedFoundationPipelineEntry[],
  block: string,
): NarratedFoundationPipelineEntry | undefined {
  return pipeline.find((entry) => entry.block === block);
}

function finiteParam(
  entry: NarratedFoundationPipelineEntry | undefined,
  key: string,
): number | undefined {
  const value = entry?.params?.[key];
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

/**
 * Format checks consume the independent output contract. Content families may
 * require a renderer chain, but cannot pin duration or geometry themselves.
 */
export function assertNarratedFoundationFormatContract(
  family: string,
  pipeline: readonly NarratedFoundationPipelineEntry[],
): void {
  const outputEntry = findEntry(pipeline, "channel_output_format");
  if (!outputEntry) return; // Legacy pipelines are normalized by channelPipelineUpgrade.
  const rawFormatId = outputEntry.params?.["formatId"];
  const rawTargetSeconds = finiteParam(outputEntry, "targetSeconds");
  if (typeof rawFormatId !== "string" || rawTargetSeconds === undefined) {
    throw new Error(`${family}: channel_output_format must pin a format id and target duration`);
  }
  let outputContract: ReturnType<typeof resolveChannelOutputFormat>;
  try {
    outputContract = resolveChannelOutputFormat({
      formatId: rawFormatId as YoutubeOutputFormatId,
      targetSeconds: rawTargetSeconds,
    });
  } catch (error) {
    throw new Error(`${family}: invalid independent output format: ${error instanceof Error ? error.message : String(error)}`);
  }
  const profile = YOUTUBE_OUTPUT_FORMATS[outputContract.formatId];
  const scriptSeconds = finiteParam(findEntry(pipeline, "script_gen"), "maxSeconds");
  const topicSeconds = finiteParam(findEntry(pipeline, "topic_select"), "targetSeconds");
  const lengthCheck = findEntry(pipeline, "length_check");
  const minimumSeconds = finiteParam(lengthCheck, "minSeconds");
  const maximumSeconds = finiteParam(lengthCheck, "maxSeconds");

  if (scriptSeconds !== undefined && scriptSeconds !== outputContract.targetSeconds) {
    throw new Error(`${family}: script_gen duration must follow channel_output_format`);
  }
  if (topicSeconds !== undefined && topicSeconds !== outputContract.targetSeconds) {
    throw new Error(`${family}: topic_select duration must follow channel_output_format`);
  }
  // Narrated renderers may use length_check; specialist pipelines can enforce
  // duration in their own assembler. When present, it follows this contract.
  if (lengthCheck && (
    minimumSeconds === undefined ||
    maximumSeconds === undefined ||
    minimumSeconds < profile.lengthSeconds[0] ||
    minimumSeconds > outputContract.targetSeconds ||
    maximumSeconds > profile.lengthSeconds[1] ||
    maximumSeconds < outputContract.targetSeconds
  )) {
    throw new Error(`${family}: length_check envelope must stay inside channel_output_format and include its target`);
  }
  const geometryBlocks = ["stock_footage", "entity_imagery", "intro_card", "quote_overlays", "timeline_assemble", "scene_compiler"];
  for (const block of geometryBlocks) {
    const entry = findEntry(pipeline, block);
    if (entry && entry.params?.["aspect"] !== outputContract.aspectRatio) {
      throw new Error(`${family}: ${block}.aspect must follow channel_output_format`);
    }
  }
  const keyframes = findEntry(pipeline, "keyframes");
  if (keyframes && keyframes.params?.["aspectRatio"] !== outputContract.aspectRatio) {
    throw new Error(`${family}: keyframes.aspectRatio must follow channel_output_format`);
  }
}
