import type { Block } from "./types";
import {
  YOUTUBE_CHANNEL_BENCHMARKS,
  isYoutubeChannelBenchmarkId,
  youtubeBenchmarkIdsFromReferences,
  youtubePrimaryOutputBenchmarkIds,
  youtubeOutputBenchmarks,
  type YoutubeChannelBenchmarkId,
  type YoutubeChannelBenchmarkReference,
  type YoutubeChannelBenchmarkRecord,
  type YoutubeOutputBenchmarkReference,
  type YoutubeOutputFormatId,
} from "./youtubeChannelBenchmarks";

export type { YoutubeChannelBenchmarkReference, YoutubeOutputBenchmarkReference, YoutubeOutputFormatId } from "./youtubeChannelBenchmarks";

export type YoutubeOutputDurationUnit = "seconds" | "minutes" | "hours";
export const YOUTUBE_OUTPUT_FORMAT_INTENTS = [
  "quick_takeaway",
  "complete_story",
  "full_episode",
  "listening_session",
] as const;
export type YoutubeOutputFormatIntent = typeof YOUTUBE_OUTPUT_FORMAT_INTENTS[number];
export const YOUTUBE_OUTPUT_FORMAT_DECISION_BASES = [
  "explicit_format",
  "requested_duration",
  "output_intent",
  "successful_channel_patterns",
  "renderer_compatibility",
  "service_default",
] as const;
export type YoutubeOutputFormatDecisionBasis = typeof YOUTUBE_OUTPUT_FORMAT_DECISION_BASES[number];

export interface YoutubeOutputFormatProfile {
  readonly id: YoutubeOutputFormatId;
  readonly label: string;
  readonly aspectRatio: "16:9" | "9:16";
  readonly lengthSeconds: readonly [number, number];
  readonly defaultSeconds: number;
  readonly stepSeconds: number;
  readonly inputUnit: YoutubeOutputDurationUnit;
  readonly note: string;
  /** Curated references inform broad pacing/legibility choices, never copied expression. */
  readonly benchmarkReferences: readonly YoutubeOutputBenchmarkReference[];
}

export interface YoutubeOutputFormatContract {
  readonly version: "youtube-output-format/v3";
  readonly formatId: YoutubeOutputFormatId;
  readonly label: string;
  readonly aspectRatio: "16:9" | "9:16";
  readonly minimumSeconds: number;
  readonly maximumSeconds: number;
  readonly stepSeconds: number;
  readonly targetSeconds: number;
  readonly benchmarkReferences: readonly YoutubeOutputBenchmarkReference[];
  /** Separate category/subcategory references; geometry selection never chooses a content niche. */
  readonly contentBenchmarkReferences: readonly YoutubeChannelBenchmarkReference[];
}

export interface YoutubeOutputFormatDecision extends YoutubeOutputFormatContract {
  readonly decision: Readonly<{
    basis: YoutubeOutputFormatDecisionBasis;
    rationale: string;
    /** Channel examples whose primary delivery patterns informed automatic selection. */
    successfulChannelIds: readonly YoutubeChannelBenchmarkId[];
    successfulChannelNames: readonly string[];
    /** Exact primary channel patterns that voted for the selected output shape. */
    selectionEvidenceChannelIds: readonly YoutubeChannelBenchmarkId[];
    selectionEvidenceChannelNames: readonly string[];
    outputReferenceChannels: readonly string[];
    contentReferenceChannels: readonly string[];
  }>;
}

/**
 * Delivery shape is its own reusable pipeline concern, independent of story
 * category, editorial profile, and renderer family. Renderer capabilities may
 * reject an unsupported combination, but cannot rewrite this contract.
 */
export const YOUTUBE_OUTPUT_FORMATS: Readonly<Record<YoutubeOutputFormatId, YoutubeOutputFormatProfile>> = {
  short_vertical: {
    id: "short_vertical", label: "Short", aspectRatio: "9:16", lengthSeconds: [15, 180],
    defaultSeconds: 50, stepSeconds: 1, inputUnit: "seconds",
    note: "Portrait output for one complete idea or story beat; YouTube accepts Shorts up to three minutes.",
    benchmarkReferences: youtubeOutputBenchmarks("short_vertical"),
  },
  long_landscape: {
    id: "long_landscape", label: "Long-form", aspectRatio: "16:9", lengthSeconds: [60, 3_600],
    defaultSeconds: 180, stepSeconds: 1, inputUnit: "minutes",
    note: "Landscape output with duration selected independently from the content modules.",
    benchmarkReferences: youtubeOutputBenchmarks("long_landscape"),
  },
  landscape_3_7_min: {
    id: "landscape_3_7_min", label: "3–7 min landscape", aspectRatio: "16:9", lengthSeconds: [180, 420],
    defaultSeconds: 180, stepSeconds: 1, inputUnit: "minutes",
    note: "Landscape output for a complete 3–7 minute video; choose it independently of the content category.",
    benchmarkReferences: youtubeOutputBenchmarks("landscape_3_7_min"),
  },
  music_loop_landscape: {
    id: "music_loop_landscape", label: "Long music loop", aspectRatio: "16:9", lengthSeconds: [3_600, 28_800],
    defaultSeconds: 7_200, stepSeconds: 3_600, inputUnit: "hours",
    note: "Long listening session with a seamless visual loop.",
    benchmarkReferences: youtubeOutputBenchmarks("music_loop_landscape"),
  },
};

export const DEFAULT_CHANNEL_OUTPUT_FORMAT_ID: YoutubeOutputFormatId = "long_landscape";

/**
 * Deterministic fallback when no channel benchmark disambiguates two profiles
 * that can both hold the requested runtime. The runtime alone is never treated
 * as the creator's aspect-ratio preference when benchmark evidence is present.
 */
export function inferChannelOutputFormatId(targetSeconds: number): YoutubeOutputFormatId {
  if (targetSeconds <= 60) return "short_vertical";
  if (targetSeconds >= 3_600) return "music_loop_landscape";
  if (targetSeconds >= 180 && targetSeconds <= 420) return "landscape_3_7_min";
  return "long_landscape";
}

/** Delivery intents are independent from content categories and renderer families. */
export const YOUTUBE_OUTPUT_FORMAT_INTENT_DEFAULTS: Readonly<Record<YoutubeOutputFormatIntent, YoutubeOutputFormatId>> = Object.freeze({
  quick_takeaway: "short_vertical",
  complete_story: "landscape_3_7_min",
  full_episode: "long_landscape",
  listening_session: "music_loop_landscape",
});

const YOUTUBE_OUTPUT_FORMAT_INTENT_SET = new Set<string>(YOUTUBE_OUTPUT_FORMAT_INTENTS);
export function isYoutubeOutputFormatIntent(value: unknown): value is YoutubeOutputFormatIntent {
  return typeof value === "string" && YOUTUBE_OUTPUT_FORMAT_INTENT_SET.has(value);
}

/**
 * One decision path for duration, aspect ratio and reference guidance. Output
 * examples are selected by delivery profile, while category examples stay in
 * a separate list so a crime/lore/learning reference cannot leak across lanes.
 */
export function recommendChannelOutputFormat(input: {
  formatId?: YoutubeOutputFormatId;
  targetSeconds?: number;
  intent?: YoutubeOutputFormatIntent;
  /** Preserves the original compiler decision after the profile is frozen into a pipeline. */
  decisionBasis?: YoutubeOutputFormatDecisionBasis;
  /** Successful channel examples used only to infer delivery shape and runtime defaults. If omitted, stable IDs are inferred from contentBenchmarkReferences. */
  successfulChannelIds?: readonly YoutubeChannelBenchmarkId[];
  /** Preserved evidence when the selected contract is replayed by the pipeline module. */
  selectionEvidenceChannelIds?: readonly YoutubeChannelBenchmarkId[];
  /** Content/category examples remain separate from delivery-shape selection. */
  contentBenchmarkReferences?: readonly YoutubeChannelBenchmarkReference[];
  /** Generic renderer capability signal; it never changes an explicit user choice. */
  supportedFormatIds?: readonly YoutubeOutputFormatId[];
  /** Runtime duration capability; only automatic defaults are fitted to this range. */
  supportedDurationRange?: Readonly<{ minimumSeconds: number; maximumSeconds: number }>;
}): YoutubeOutputFormatDecision {
  if (input.formatId !== undefined && !Object.hasOwn(YOUTUBE_OUTPUT_FORMATS, input.formatId)) {
    throw new Error(`unknown YouTube output format ${String(input.formatId)}`);
  }
  if (input.intent !== undefined && !isYoutubeOutputFormatIntent(input.intent)) {
    throw new Error(`unknown YouTube output-format intent ${String(input.intent)}`);
  }
  if (input.targetSeconds !== undefined && (!Number.isFinite(input.targetSeconds) || input.targetSeconds <= 0)) {
    throw new Error("YouTube output-format target duration must be a finite positive number of seconds");
  }
  const allFormatIds = Object.keys(YOUTUBE_OUTPUT_FORMATS) as YoutubeOutputFormatId[];
  const supported = input.supportedFormatIds === undefined
    ? allFormatIds
    : [...new Set(input.supportedFormatIds)];
  for (const id of supported) {
    if (!Object.hasOwn(YOUTUBE_OUTPUT_FORMATS, id)) {
      throw new Error(`renderer declares unknown YouTube output format ${String(id)}`);
    }
  }
  if (supported.length === 0) {
    throw new Error("renderer declares no supported YouTube output formats");
  }
  // Keep the format module useful on its own: a pipeline only needs to pass
  // the selected content references, not duplicate their stable benchmark IDs
  // into a second parameter. Explicit cohorts still take precedence.
  const cohortInputChannelIds = input.successfulChannelIds
    ?? youtubeBenchmarkIdsFromReferences(input.contentBenchmarkReferences ?? []);
  const scopedSuccessfulChannelIds = Object.freeze([...new Set(cohortInputChannelIds)]);
  for (const id of scopedSuccessfulChannelIds) {
    if (!isYoutubeChannelBenchmarkId(id)) throw new Error(`unknown YouTube channel benchmark ${String(id)}`);
  }
  const suppliedSelectionEvidence = input.selectionEvidenceChannelIds === undefined
    ? undefined
    : Object.freeze([...new Set(input.selectionEvidenceChannelIds)]);
  for (const id of suppliedSelectionEvidence ?? []) {
    if (!isYoutubeChannelBenchmarkId(id)) throw new Error(`unknown YouTube format-evidence channel ${String(id)}`);
    if (!scopedSuccessfulChannelIds.includes(id)) {
      throw new Error(`YouTube format evidence ${id} must be included in the successful-channel cohort`);
    }
  }
  // An exact caller duration is still a request even if the selected renderer
  // cannot satisfy it. Choose the editorial profile from every format that can
  // hold that duration, then let the separate capability/admission check report
  // the mismatch without rewriting the request to make it appear valid.
  const supportsDuration = (id: YoutubeOutputFormatId) => {
        const [minimumSeconds, maximumSeconds] = YOUTUBE_OUTPUT_FORMATS[id].lengthSeconds;
        return input.targetSeconds! >= minimumSeconds && input.targetSeconds! <= maximumSeconds;
  };
  const supportedDurationCompatible = input.targetSeconds === undefined
    ? supported
    : supported.filter(supportsDuration);
  const durationCompatible = input.targetSeconds === undefined || supportedDurationCompatible.length > 0
    ? supportedDurationCompatible
    : (Object.keys(YOUTUBE_OUTPUT_FORMATS) as YoutubeOutputFormatId[]).filter(supportsDuration);
  const automaticBenchmarkSelection = !input.formatId && !input.intent;
  const scopedRecommendation = automaticBenchmarkSelection
    ? recommendFromChannelPatterns(scopedSuccessfulChannelIds, durationCompatible)
    : undefined;
  // Category examples get first say. If they do not identify one supported
  // primary shape (for example, a sleep channel whose references have no
  // primary format pattern), use the curated cross-category cohort instead.
  const registrySuccessfulChannelIds = automaticBenchmarkSelection && !scopedRecommendation
    ? youtubePrimaryOutputBenchmarkIds()
    : [];
  const registryRecommendation = registrySuccessfulChannelIds.length > 0
    ? recommendFromChannelPatterns(registrySuccessfulChannelIds, durationCompatible)
    : undefined;
  const benchmarkRecommendation = scopedRecommendation ?? registryRecommendation;
  const selectedBenchmarkChannelIds = !automaticBenchmarkSelection
    ? scopedSuccessfulChannelIds
    : scopedRecommendation
      ? scopedSuccessfulChannelIds
      : registryRecommendation
        ? registrySuccessfulChannelIds
        : [];
  const successfulChannelIds = Object.freeze([...new Set(selectedBenchmarkChannelIds)]);
  const compatibilityFormat = supported.includes(DEFAULT_CHANNEL_OUTPUT_FORMAT_ID)
    ? DEFAULT_CHANNEL_OUTPUT_FORMAT_ID
    : supported[0];
  const formatId = input.formatId
    ?? (input.targetSeconds !== undefined
      ? benchmarkRecommendation?.formatId ?? chooseDurationFallback(input.targetSeconds, durationCompatible)
      : input.intent
        ? YOUTUBE_OUTPUT_FORMAT_INTENT_DEFAULTS[input.intent]
        : benchmarkRecommendation?.formatId ?? compatibilityFormat);
  // The standalone block is run again after compile-time selection. Preserve
  // the exact voters so its rationale and the QA handoff do not lose evidence.
  const replayEvidence = input.decisionBasis === "successful_channel_patterns" && input.formatId
    ? recommendFromChannelPatterns(scopedSuccessfulChannelIds, [formatId])?.channelIds
    : undefined;
  const selectionEvidenceChannelIds = Object.freeze([...(suppliedSelectionEvidence
    ?? replayEvidence
    ?? (benchmarkRecommendation?.formatId === formatId ? benchmarkRecommendation.channelIds : []))]);
  for (const id of selectionEvidenceChannelIds) {
    const pattern = (YOUTUBE_CHANNEL_BENCHMARKS[id] as YoutubeChannelBenchmarkRecord | undefined)?.output?.[formatId];
    if (!pattern?.primaryForChannel) {
      throw new Error(`YouTube format evidence ${id} does not support the selected ${formatId} profile`);
    }
  }
  const profile = YOUTUBE_OUTPUT_FORMATS[formatId];
  const defaultTargetSeconds = profile.defaultSeconds;
  const targetSeconds = input.targetSeconds ?? fitDefaultTargetSeconds({
    formatId,
    targetSeconds: defaultTargetSeconds,
    supportedDurationRange: input.supportedDurationRange,
  });
  const contract = resolveChannelOutputFormat({
    formatId,
    ...(targetSeconds !== undefined ? { targetSeconds } : {}),
    ...(input.contentBenchmarkReferences
      ? { contentBenchmarkReferences: input.contentBenchmarkReferences }
      : {}),
  });
  const inferredBasis: YoutubeOutputFormatDecisionBasis = input.formatId
    ? "explicit_format"
    : input.targetSeconds !== undefined
      ? "requested_duration"
      : input.intent
        ? "output_intent"
        : benchmarkRecommendation
          ? "successful_channel_patterns"
          : compatibilityFormat !== DEFAULT_CHANNEL_OUTPUT_FORMAT_ID
            ? "renderer_compatibility"
            : "service_default";
  const basis = input.decisionBasis ?? inferredBasis;
  const outputReferenceChannels = Object.freeze(contract.benchmarkReferences.map(({ name }) => name));
  const contentReferenceChannels = Object.freeze(contract.contentBenchmarkReferences.map(({ name }) => name));
  const successfulChannelNames = Object.freeze(successfulChannelIds.map((id) => YOUTUBE_CHANNEL_BENCHMARKS[id].name));
  const selectionEvidenceChannelNames = Object.freeze(selectionEvidenceChannelIds.map((id) => YOUTUBE_CHANNEL_BENCHMARKS[id].name));
  const outputExamples = outputReferenceChannels.length ? outputReferenceChannels.join(", ") : "none supplied";
  const contentExamples = contentReferenceChannels.length ? contentReferenceChannels.join(", ") : "none supplied";
  const supportedRange = input.supportedDurationRange;
  const durationConstraintNote = supportedRange
    && input.targetSeconds === undefined
    && contract.targetSeconds !== defaultTargetSeconds
    ? ` The automatic duration was fitted to the renderer's ${supportedRange.minimumSeconds}–${supportedRange.maximumSeconds}s capability.`
    : "";
  const rationale = `${basis === "explicit_format"
    ? "The requested delivery profile takes priority."
    : basis === "requested_duration"
      ? selectionEvidenceChannelNames.length
        ? `The exact requested duration is retained. Among compatible profiles, successful-channel examples ${selectionEvidenceChannelNames.join(", ")} favor this delivery shape.`
        : "The requested duration selects a compatible delivery profile."
    : basis === "output_intent"
      ? `The ${input.intent?.replaceAll("_", " ")} delivery intent recommends this profile. The named channel examples below inform its broad pacing and framing guidance.`
    : basis === "successful_channel_patterns"
      ? `No format, duration, or delivery intent was specified. This profile is supported by the selected successful-channel examples: ${selectionEvidenceChannelNames.join(", ") || "no named channels"}.`
      : basis === "renderer_compatibility"
        ? "No format, duration, or delivery intent was specified. The renderer's declared supported formats exclude the service default, so this compatible profile is selected."
        : "The shared service default is used because the request supplied no format or duration."} ${contract.label} is ${contract.aspectRatio} at ${contract.targetSeconds}s.${durationConstraintNote} Its format examples are ${outputExamples}; its separately scoped content examples are ${contentExamples}. Use their broad pacing and readability traits only; they are editorial references, not view-performance guarantees or material to copy.`;
  return Object.freeze({
    ...contract,
    decision: Object.freeze({
      basis,
      rationale,
      successfulChannelIds,
      successfulChannelNames,
      selectionEvidenceChannelIds,
      selectionEvidenceChannelNames,
      outputReferenceChannels,
      contentReferenceChannels,
    }),
  });
}

function chooseDurationFallback(
  targetSeconds: number,
  compatible: readonly YoutubeOutputFormatId[],
): YoutubeOutputFormatId {
  if (compatible.length === 0) {
    throw new Error(`no supported YouTube output format includes the requested ${targetSeconds}s duration`);
  }
  const inferred = inferChannelOutputFormatId(targetSeconds);
  if (compatible.includes(inferred)) return inferred;
  if (compatible.includes(DEFAULT_CHANNEL_OUTPUT_FORMAT_ID)) return DEFAULT_CHANNEL_OUTPUT_FORMAT_ID;
  return compatible[0]!;
}

function fitDefaultTargetSeconds(input: {
  formatId: YoutubeOutputFormatId;
  targetSeconds: number;
  supportedDurationRange?: Readonly<{ minimumSeconds: number; maximumSeconds: number }>;
}): number {
  const range = input.supportedDurationRange;
  if (!range) return input.targetSeconds;
  if (!Number.isFinite(range.minimumSeconds) || !Number.isFinite(range.maximumSeconds) || range.minimumSeconds > range.maximumSeconds) {
    throw new Error("renderer duration capability must be a finite, ordered range");
  }
  const [profileMinimum, profileMaximum] = YOUTUBE_OUTPUT_FORMATS[input.formatId].lengthSeconds;
  const minimumSeconds = Math.max(profileMinimum, range.minimumSeconds);
  const maximumSeconds = Math.min(profileMaximum, range.maximumSeconds);
  if (minimumSeconds > maximumSeconds) {
    // Preserve an explicit profile/intent so admission can report the exact
    // unsupported request; never silently replace the caller's choice.
    return input.targetSeconds;
  }
  return Math.min(maximumSeconds, Math.max(minimumSeconds, input.targetSeconds));
}

/**
 * Use only explicitly selected channel identities' primary output patterns as
 * an automatic default. Content guidance is deliberately not an input here.
 */
function recommendFromChannelPatterns(
  successfulChannelIds: readonly YoutubeChannelBenchmarkId[],
  supportedFormatIds: readonly YoutubeOutputFormatId[],
): { formatId: YoutubeOutputFormatId; channelIds: readonly YoutubeChannelBenchmarkId[]; channels: readonly string[] } | undefined {
  const evidence = new Map<YoutubeOutputFormatId, Set<YoutubeChannelBenchmarkId>>();
  for (const id of successfulChannelIds) {
    const channel = YOUTUBE_CHANNEL_BENCHMARKS[id] as YoutubeChannelBenchmarkRecord;
    for (const [formatId, profile] of Object.entries(channel.output ?? {}) as [YoutubeOutputFormatId, NonNullable<typeof channel.output>[YoutubeOutputFormatId]][]) {
      if (!profile?.primaryForChannel || !supportedFormatIds.includes(formatId)) continue;
      const channels = evidence.get(formatId) ?? new Set<YoutubeChannelBenchmarkId>();
      channels.add(id);
      evidence.set(formatId, channels);
    }
  }
  const ranked = [...evidence.entries()].sort((a, b) => b[1].size - a[1].size);
  if (!ranked.length || (ranked[1] && ranked[0][1].size === ranked[1][1].size)) return undefined;
  const channelIds = Object.freeze([...ranked[0][1]]);
  return {
    formatId: ranked[0][0],
    channelIds,
    channels: Object.freeze(channelIds.map((id) => (YOUTUBE_CHANNEL_BENCHMARKS[id] as YoutubeChannelBenchmarkRecord).name)),
  };
}

/** Resolves output geometry/time without consulting a content or renderer family. */
export function resolveChannelOutputFormat(input: {
  formatId?: YoutubeOutputFormatId;
  targetSeconds?: number;
  contentBenchmarkReferences?: readonly YoutubeChannelBenchmarkReference[];
}) {
  const formatId = input.formatId ?? DEFAULT_CHANNEL_OUTPUT_FORMAT_ID;
  const profile = YOUTUBE_OUTPUT_FORMATS[formatId];
  if (!profile) throw new Error(`unknown output format ${String(formatId)}`);
  const requested = input.targetSeconds ?? profile.defaultSeconds;
  if (!Number.isFinite(requested)) throw new Error(`${formatId} requires a finite target duration`);
  const [minimumSeconds, maximumSeconds] = profile.lengthSeconds;
  if (requested < minimumSeconds || requested > maximumSeconds) {
    throw new Error(`${formatId} target must be ${minimumSeconds}–${maximumSeconds} seconds`);
  }
  if ((Math.round(requested) - minimumSeconds) % profile.stepSeconds !== 0) {
    throw new Error(`${formatId} target must use ${profile.stepSeconds}-second increments`);
  }
  return Object.freeze({
    version: "youtube-output-format/v3" as const,
    formatId,
    label: profile.label,
    aspectRatio: profile.aspectRatio,
    minimumSeconds,
    maximumSeconds,
    stepSeconds: profile.stepSeconds,
    targetSeconds: Math.round(requested),
    benchmarkReferences: profile.benchmarkReferences,
    contentBenchmarkReferences: Object.freeze([...(input.contentBenchmarkReferences ?? [])]),
  });
}

/** Reusable prompt guidance for the independent delivery-shape decision. */
export function channelOutputFormatPromptGuidance(value: unknown): string | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const output = value as Record<string, unknown>;
  const formatId = typeof output["formatId"] === "string"
    ? output["formatId"] as YoutubeOutputFormatId
    : undefined;
  const profile = formatId ? YOUTUBE_OUTPUT_FORMATS[formatId] : undefined;
  if (!profile || !Array.isArray(output["benchmarkReferences"])) return undefined;
  const decision = output["decision"] && typeof output["decision"] === "object" && !Array.isArray(output["decision"])
    ? output["decision"] as Record<string, unknown>
    : undefined;
  const references = output["benchmarkReferences"].flatMap((reference) => {
    if (!reference || typeof reference !== "object" || Array.isArray(reference)) return [];
    const row = reference as Record<string, unknown>;
    const traits = Array.isArray(row["benchmarkTraits"])
      ? row["benchmarkTraits"].filter((trait): trait is string => typeof trait === "string")
      : [];
    if (typeof row["name"] !== "string" || typeof row["url"] !== "string" || traits.length === 0) return [];
    const use = typeof row["formatUse"] === "string" ? row["formatUse"] : "format reference";
    const benchmarkId = isYoutubeChannelBenchmarkId(row["benchmarkId"]) ? ` [${row["benchmarkId"]}]` : "";
    return [`${row["name"]}${benchmarkId} (${row["url"]}; ${use}): ${traits.join(", ")}`];
  });
  if (references.length === 0) return undefined;
  const contentReferences = Array.isArray(output["contentBenchmarkReferences"])
    ? output["contentBenchmarkReferences"].flatMap((reference) => {
        if (!reference || typeof reference !== "object" || Array.isArray(reference)) return [];
        const row = reference as Record<string, unknown>;
        const traits = Array.isArray(row["benchmarkTraits"])
          ? row["benchmarkTraits"].filter((trait): trait is string => typeof trait === "string")
          : [];
        if (typeof row["name"] !== "string" || typeof row["url"] !== "string" || traits.length === 0) return [];
        const appliesWhen = typeof row["appliesWhen"] === "string" ? ` (only ${row["appliesWhen"]})` : "";
        return [`${row["name"]}${appliesWhen} (${row["url"]}): ${traits.join(", ")}`];
      })
    : [];
  const contentGuidance = contentReferences.length
    ? ` Keep the chosen content category/subcategory informed by its own successful-channel references: ${contentReferences.join("; ")}.`
    : " The channel identity module supplies category-specific successful-channel references separately.";
  const decisionGuidance = typeof decision?.["rationale"] === "string" ? ` Decision: ${decision["rationale"]}` : "";
  return `Output contract: ${profile.label}, ${String(output["aspectRatio"])}, ${String(output["targetSeconds"])} seconds.${decisionGuidance} This separate output-format profile uses these established-channel references for broad structural guidance only: ${references.join("; ")}.${contentGuidance} Keep the selected content category and channel identity intact; use the references' general pacing and readability traits, never copy their specific creative expression.`.slice(0, 2400);
}

export const channelOutputFormat: Block = {
  id: "channel_output_format",
  consumes: [],
  produces: ["channelOutputFormat"],
  run: async (ctx) => {
    const rawFormatId = ctx.params.formatId;
    const formatId = typeof rawFormatId === "string" ? rawFormatId as YoutubeOutputFormatId : undefined;
    const targetSeconds = Number(ctx.params.targetSeconds);
    const rawIntent = ctx.params.intent;
    if (rawIntent !== undefined && (typeof rawIntent !== "string" || !YOUTUBE_OUTPUT_FORMAT_INTENT_SET.has(rawIntent))) {
      throw new Error(`unknown YouTube output-format intent ${String(rawIntent)}`);
    }
    const rawDecisionBasis = ctx.params.decisionBasis;
    if (rawDecisionBasis !== undefined && (typeof rawDecisionBasis !== "string"
      || !YOUTUBE_OUTPUT_FORMAT_DECISION_BASES.includes(rawDecisionBasis as YoutubeOutputFormatDecisionBasis))) {
      throw new Error(`unknown YouTube output-format decision basis ${String(rawDecisionBasis)}`);
    }
    const rawContentReferences = ctx.params.contentBenchmarkReferences;
    const contentBenchmarkReferences = Array.isArray(rawContentReferences)
      ? rawContentReferences.filter((value): value is YoutubeChannelBenchmarkReference => {
          if (!value || typeof value !== "object" || Array.isArray(value)) return false;
          const row = value as Record<string, unknown>;
          return typeof row["name"] === "string" && typeof row["url"] === "string"
            && Array.isArray(row["benchmarkTraits"])
            && row["benchmarkTraits"].length > 0
            && row["benchmarkTraits"].every((trait) => typeof trait === "string");
        })
      : [];
    const rawSuccessfulChannelIds = ctx.params.successfulChannelIds;
    if (rawSuccessfulChannelIds !== undefined
      && (!Array.isArray(rawSuccessfulChannelIds) || !rawSuccessfulChannelIds.every(isYoutubeChannelBenchmarkId))) {
      throw new Error("successful YouTube channel references must use known benchmark ids");
    }
    const rawSelectionEvidenceChannelIds = ctx.params.selectionEvidenceChannelIds;
    if (rawSelectionEvidenceChannelIds !== undefined
      && (!Array.isArray(rawSelectionEvidenceChannelIds) || !rawSelectionEvidenceChannelIds.every(isYoutubeChannelBenchmarkId))) {
      throw new Error("YouTube format evidence must use known benchmark ids");
    }
    return {
      channelOutputFormat: recommendChannelOutputFormat({
        ...(formatId ? { formatId } : {}),
        ...(Number.isFinite(targetSeconds) && targetSeconds > 0 ? { targetSeconds } : {}),
        ...(typeof rawIntent === "string" ? { intent: rawIntent as YoutubeOutputFormatIntent } : {}),
        ...(typeof rawDecisionBasis === "string"
          ? { decisionBasis: rawDecisionBasis as YoutubeOutputFormatDecisionBasis }
          : {}),
        ...(Array.isArray(rawSuccessfulChannelIds) ? { successfulChannelIds: rawSuccessfulChannelIds } : {}),
        ...(Array.isArray(rawSelectionEvidenceChannelIds) ? { selectionEvidenceChannelIds: rawSelectionEvidenceChannelIds } : {}),
        contentBenchmarkReferences,
      }),
    };
  },
};
