import type { PipelineEntry } from "./types";
import {
  compilePipeline,
  completePipelineForPolicy,
  type PipelineCompilation,
} from "./pipelineCompiler";
import { validatePipeline } from "./validate";
import { comparablePipeline } from "./channelPipelineComparable";
import { familyTimeScalingContract } from "./families";
import {
  YOUTUBE_OUTPUT_FORMAT_DECISION_BASES,
  YOUTUBE_OUTPUT_FORMAT_INTENTS,
  recommendChannelOutputFormat,
  resolveChannelOutputFormat,
  YOUTUBE_OUTPUT_FORMATS,
} from "./channelOutputFormat";
import {
  isYoutubeChannelBenchmarkId,
  youtubeBenchmarkIdsFromReferences,
  youtubePrimaryOutputBenchmarkIds,
  type YoutubeChannelBenchmarkReference,
} from "./youtubeChannelBenchmarks";
export { comparablePipeline } from "./channelPipelineComparable";

export interface ChannelPipelineUpgradePlan {
  changed: boolean;
  entries: PipelineEntry[];
  inserted: string[];
  retired: string[];
  compilation: PipelineCompilation;
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
}

function benchmarkReferences(value: unknown): YoutubeChannelBenchmarkReference[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((candidate) => {
    const row = asRecord(candidate);
    if (typeof row?.["name"] !== "string" || typeof row["url"] !== "string"
      || !Array.isArray(row["benchmarkTraits"])
      || row["benchmarkTraits"].length === 0
      || !row["benchmarkTraits"].every((trait) => typeof trait === "string")) return [];
    return [{
      ...(isYoutubeChannelBenchmarkId(row["benchmarkId"]) ? { benchmarkId: row["benchmarkId"] } : {}),
      name: row["name"],
      url: row["url"],
      benchmarkTraits: row["benchmarkTraits"] as string[],
      ...(typeof row["appliesWhen"] === "string" ? { appliesWhen: row["appliesWhen"] } : {}),
    }];
  });
}

/**
 * Materialize the same production-policy completion used by the runtime.
 *
 * This deliberately upgrades the channel's selected flow instead of replacing
 * it with a generic archetype. Specialist engines (whiteboard, motion-comic,
 * finance inserts, lofi, and future channel-specific modules) therefore remain
 * selected while proven retired rows are removed and uniquely required
 * contract modules are inserted.
 */
export function planChannelPipelineUpgrade(
  source: readonly PipelineEntry[],
): ChannelPipelineUpgradePlan {
  const blocks = new Set(source.map((entry) => entry.block));
  const isMusicLoop = blocks.has("scene_planner")
    && blocks.has("keyframes")
    && blocks.has("loop_clips")
    && blocks.has("assemble")
    && !blocks.has("timeline_assemble");
  const defaultOutputFormatId = isMusicLoop ? "music_loop_landscape" : "long_landscape";
  const defaultOutputSeconds = resolveChannelOutputFormat({ formatId: defaultOutputFormatId }).targetSeconds;
  let prepared = [...source];
  let musicLoopTargetSeconds = defaultOutputSeconds;
  if (isMusicLoop) {
    const scaling = familyTimeScalingContract("music_loop");
    if (scaling.method !== "stream_loop") {
      throw new Error("music-loop pipeline upgrade has no stream-loop scaling contract");
    }
    const requested = Number(source.find((entry) => entry.block === "assemble")?.params?.durationSec);
    try {
      musicLoopTargetSeconds = resolveChannelOutputFormat({
        formatId: "music_loop_landscape",
        ...(Number.isFinite(requested) && requested > 0 ? { targetSeconds: requested } : {}),
      }).targetSeconds;
    } catch {
      musicLoopTargetSeconds = resolveChannelOutputFormat({ formatId: "music_loop_landscape" }).targetSeconds;
    }
    prepared = prepared.map((entry) => {
      if (entry.block !== "scene_planner" && entry.block !== "loop_clips" && entry.block !== "assemble") return entry;
      const params = { ...(entry.params ?? {}) };
      if (entry.block === "scene_planner") params.clipDurationSec = scaling.sourceSegmentSeconds;
      if (entry.block === "loop_clips") {
        params.segmentCount = scaling.sourceSegmentCount;
        params.clipDurationSec = scaling.sourceSegmentSeconds;
        params.loopMode = scaling.loopMode;
        params.flfCrossfadeSec = 0.4;
        delete params.crossfadeSec;
      }
      if (entry.block === "assemble") delete params.durationSec;
      return { ...entry, params };
    });
  }
  const priorOutputModule = prepared.find((entry) => entry.block === "channel_output_format");
  const legacyCandidateSeconds = isMusicLoop
    ? musicLoopTargetSeconds
    : Number(
      prepared.find((entry) => entry.block === "length_check")?.params?.maxSeconds
      ?? prepared.find((entry) => entry.params?.targetSeconds !== undefined)?.params?.targetSeconds
      ?? defaultOutputSeconds,
    );
  const priorFormatId = typeof priorOutputModule?.params?.formatId === "string"
    ? priorOutputModule.params.formatId as Parameters<typeof resolveChannelOutputFormat>[0]["formatId"]
    : undefined;
  const priorTargetSeconds = Number(priorOutputModule?.params?.targetSeconds);
  const targetSeconds = Number.isFinite(priorTargetSeconds) && priorTargetSeconds > 0
    ? priorTargetSeconds
    : Number.isFinite(legacyCandidateSeconds) && legacyCandidateSeconds > 0
      ? legacyCandidateSeconds
      : defaultOutputSeconds;
  const priorParams = priorOutputModule?.params ?? {};
  const priorIdentityStandard = asRecord(prepared.find((entry) => entry.block === "channel_format_identity")?.params?.standard);
  const contentBenchmarkReferences = benchmarkReferences(priorParams.contentBenchmarkReferences)
    .concat(benchmarkReferences(priorIdentityStandard?.["goldenReferences"]))
    .filter((reference, index, all) => all.findIndex((candidate) =>
      candidate.benchmarkId === reference.benchmarkId && candidate.name === reference.name && candidate.url === reference.url) === index);
  const rawSuccessfulChannelIds = priorParams.successfulChannelIds;
  const successfulChannelIds = rawSuccessfulChannelIds === undefined
    ? youtubeBenchmarkIdsFromReferences(contentBenchmarkReferences)
    : Array.isArray(rawSuccessfulChannelIds) && rawSuccessfulChannelIds.every(isYoutubeChannelBenchmarkId)
      ? rawSuccessfulChannelIds
      : (() => { throw new Error("persisted channel output format has invalid successful-channel evidence"); })();
  const selectedChannelIds = successfulChannelIds.length > 0
    ? successfulChannelIds
    : youtubePrimaryOutputBenchmarkIds();
  const rawSelectionEvidence = priorParams.selectionEvidenceChannelIds;
  if (rawSelectionEvidence !== undefined
    && (!Array.isArray(rawSelectionEvidence) || !rawSelectionEvidence.every(isYoutubeChannelBenchmarkId))) {
    throw new Error("persisted channel output format has invalid format-selection evidence");
  }
  const rawDecisionBasis = priorParams.decisionBasis;
  const decisionBasis = typeof rawDecisionBasis === "string"
    && YOUTUBE_OUTPUT_FORMAT_DECISION_BASES.includes(rawDecisionBasis as typeof YOUTUBE_OUTPUT_FORMAT_DECISION_BASES[number])
    ? rawDecisionBasis as typeof YOUTUBE_OUTPUT_FORMAT_DECISION_BASES[number]
    : undefined;
  const rawIntent = priorParams.intent;
  const intent = typeof rawIntent === "string"
    && YOUTUBE_OUTPUT_FORMAT_INTENTS.includes(rawIntent as typeof YOUTUBE_OUTPUT_FORMAT_INTENTS[number])
    ? rawIntent as typeof YOUTUBE_OUTPUT_FORMAT_INTENTS[number]
    : undefined;
  const formatId = priorFormatId && Object.hasOwn(YOUTUBE_OUTPUT_FORMATS, priorFormatId)
    ? priorFormatId
    : undefined;
  const outputDecision = recommendChannelOutputFormat({
    ...(formatId ? { formatId } : {}),
    targetSeconds,
    ...(intent ? { intent } : {}),
    ...(decisionBasis ? { decisionBasis } : {}),
    successfulChannelIds: selectedChannelIds,
    ...(Array.isArray(rawSelectionEvidence) ? { selectionEvidenceChannelIds: rawSelectionEvidence } : {}),
    contentBenchmarkReferences,
  });
  const outputContract = resolveChannelOutputFormat({
    formatId: outputDecision.formatId,
    targetSeconds: outputDecision.targetSeconds,
    contentBenchmarkReferences,
  });
  const outputProfile = YOUTUBE_OUTPUT_FORMATS[outputContract.formatId];
  const outputFormatEntry: PipelineEntry = {
    block: "channel_output_format",
    params: {
      formatId: outputContract.formatId,
      targetSeconds: outputContract.targetSeconds,
      decisionBasis: outputDecision.decision.basis,
      successfulChannelIds: outputDecision.decision.successfulChannelIds,
      selectionEvidenceChannelIds: outputDecision.decision.selectionEvidenceChannelIds,
      contentBenchmarkReferences: outputDecision.contentBenchmarkReferences,
      ...(intent ? { intent } : {}),
    },
  };
  const geometryBlocks = new Set([
    "stock_footage", "entity_imagery", "intro_card", "quote_overlays", "timeline_assemble", "scene_compiler",
  ]);
  prepared = [outputFormatEntry, ...prepared.filter((entry) => entry.block !== "channel_output_format")];
  const completed = completePipelineForPolicy(prepared);
  const outputBoundEntries = completed.entries.map((entry) => {
    const params = { ...(entry.params ?? {}) };
    if (geometryBlocks.has(entry.block)) params.aspect = outputContract.aspectRatio;
    if (entry.block === "keyframes") params.aspectRatio = outputContract.aspectRatio;
    if (entry.block === "length_check") {
      params.minSeconds = outputProfile.lengthSeconds[0];
      params.maxSeconds = outputProfile.lengthSeconds[1];
    }
    if (entry.block === "script_gen") params.maxSeconds = outputContract.targetSeconds;
    return { ...entry, params };
  });
  const resolved = validatePipeline(outputBoundEntries);
  const compilation = compilePipeline(resolved);

  // The production policy rejects these already. Keep this explicit here so a
  // future policy relaxation can never turn a persisted-channel migration into
  // a legacy-module backdoor.
  const unsafe = compilation.modules.filter(
    (module) => module.certification === "legacy" || module.certification === "revoked",
  );
  if (unsafe.length) {
    throw new Error(
      `channel pipeline contains non-production modules: ${unsafe
        .map((module) => `${module.id}:${module.certification}`)
        .join(", ")}`,
    );
  }

  return {
    changed: comparablePipeline(source) !== comparablePipeline(outputBoundEntries),
    entries: outputBoundEntries,
    inserted: completed.inserted,
    retired: completed.retired,
    compilation,
  };
}
