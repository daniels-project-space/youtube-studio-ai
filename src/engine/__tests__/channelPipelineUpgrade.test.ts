import assert from "node:assert/strict";
import { registerAllBlocks } from "@/engine/blocks";
import { planChannelPipelineUpgrade } from "@/engine/channelPipelineUpgrade";
import { YOUTUBE_OUTPUT_FORMATS } from "@/engine/channelOutputFormat";
import { youtubeContentBenchmark, youtubePrimaryOutputBenchmarkIds } from "@/engine/youtubeChannelBenchmarks";
import type { PipelineEntry } from "@/engine/types";

registerAllBlocks();

const liveQuietStoic: PipelineEntry[] = [
  "competitor_research", "topic_select", "script_gen", "qa_script", "originality_gate",
  "compliance_check", "narration_tts", "stock_footage", "entity_imagery", "music",
  "intro_card", "quote_overlays", "timeline_assemble", "qa_refine", "length_check",
  "captions", "metadata", "thumbnail_gen", "qa_visual", "upload_draft", "notify", "cleanup",
].map((block) => ({ block }));

const quietPlan = planChannelPipelineUpgrade(liveQuietStoic);
assert.equal(quietPlan.changed, true);
assert.deepEqual(quietPlan.retired, ["qa_refine"]);
assert(!quietPlan.entries.some((entry) => entry.block === "qa_refine"));
assert(
  quietPlan.entries.some((entry) => entry.block === "story_spine"),
  "externally narrated legacy channels receive the current timed story spine",
);
for (const brief of ["director_brief", "dp_brief", "editor_brief", "composer_brief", "critic_spec"]) {
  assert(quietPlan.entries.some((entry) => entry.block === brief), `missing required ${brief}`);
}
assert(
  quietPlan.compilation.modules.every(
    (module) => module.certification !== "legacy" && module.certification !== "revoked",
  ),
);

const liveWhiteboard: PipelineEntry[] = [
  "competitor_research", "topic_select", "director_brief", "editor_brief", "composer_brief",
  "critic_spec", "compliance_check", "music", "whiteboard_scribe", "originality_gate",
  "metadata", "thumbnail_gen", "qa_visual", "upload_draft", "notify", "cleanup",
].map((block) => ({ block }));
const whiteboardPlan = planChannelPipelineUpgrade(liveWhiteboard);
assert(whiteboardPlan.entries.some((entry) => entry.block === "whiteboard_scribe"));
assert(whiteboardPlan.entries.some((entry) => entry.block === "dp_brief"));
assert.equal(
  whiteboardPlan.entries.find((entry) => entry.block === "channel_output_format")?.params?.targetSeconds,
  YOUTUBE_OUTPUT_FORMATS.long_landscape.defaultSeconds,
  "legacy pipelines take their missing default runtime from the independent output-format module",
);
for (const unrelated of ["script_gen", "narration_tts", "stock_footage", "timeline_assemble"]) {
  assert(
    !whiteboardPlan.entries.some((entry) => entry.block === unrelated),
    `specialist whiteboard flow must not inherit ${unrelated}`,
  );
}

// A persisted/custom channel may have been authored before evidence-backed
// visual QA existed. The production compiler must add exactly one real release
// gate directly before upload instead of trusting a caller-specific checklist.
const noVisualGate = liveWhiteboard.filter((entry) => entry.block !== "qa_visual");
const noVisualGatePlan = planChannelPipelineUpgrade(noVisualGate);
assert(noVisualGatePlan.inserted.includes("qa_visual"), "legacy upload pipelines must receive qa_visual");
const qaIndex = noVisualGatePlan.entries.findIndex((entry) => entry.block === "qa_visual");
const uploadIndex = noVisualGatePlan.entries.findIndex((entry) => entry.block === "upload_draft");
assert.equal(qaIndex, uploadIndex - 1, "qa_visual must review the final render immediately before upload");
assert.equal(noVisualGatePlan.entries[qaIndex]?.params?.qaProfile, "production");
assert.equal(noVisualGatePlan.entries[qaIndex]?.params?.audioQa, true, "an injected final review must score audio aesthetics");

const legacyAudioDisabled = liveWhiteboard.map((entry) =>
  entry.block === "qa_visual" ? { ...entry, params: { qaProfile: "production", audioQa: false } } : entry,
);
const legacyAudioDisabledPlan = planChannelPipelineUpgrade(legacyAudioDisabled);
assert.equal(
  legacyAudioDisabledPlan.entries.find((entry) => entry.block === "qa_visual")?.params?.audioQa,
  true,
  "an upgraded persisted upload pipeline must not retain a loudness-only QA configuration",
);

const draftVisualGate = liveWhiteboard.map((entry) =>
  entry.block === "qa_visual" ? { ...entry, params: { qaProfile: "draft" } } : entry,
);
assert.throws(
  () => planChannelPipelineUpgrade(draftVisualGate),
  /upload_draft cannot use qa_visual qaProfile=draft/,
  "an upload pipeline cannot silently downgrade the mandatory visual gate",
);

const liveLofi: PipelineEntry[] = [
  { block: "competitor_research" },
  { block: "topic_select" },
  { block: "scene_planner", params: { visualStyle: "lofi", clipDurationSec: 5 } },
  { block: "keyframes", params: { aspectRatio: "16:9", visualStyle: "lofi" } },
  { block: "loop_clips", params: { clipDurationSec: 10, visualStyle: "lofi", crossfadeSec: 2.5 } },
  { block: "upscale", params: { targetResolution: "4k", targetFps: 30 } },
  { block: "music", params: { provider: "suno" } },
  { block: "metadata" },
  { block: "intro_card" },
  { block: "assemble", params: { durationSec: 180, deblurIntro: true } },
  { block: "thumbnail_gen" },
  { block: "qa_visual" },
  { block: "upload_draft" },
  { block: "notify" },
  { block: "cleanup" },
];
const lofiPlan = planChannelPipelineUpgrade(liveLofi);
assert.deepEqual(lofiPlan.retired, ["intro_card"]);
assert(!lofiPlan.entries.some((entry) => entry.block === "intro_card"));
assert.deepEqual(
  lofiPlan.entries.find((entry) => entry.block === "loop_clips")?.params,
  { visualStyle: "lofi", segmentCount: 2, clipDurationSec: 15, loopMode: "flf2v", flfCrossfadeSec: 0.4 },
  "existing music-loop channels must migrate from the old single 10s clip to the sealed 2×15s source",
);
assert.equal(
  lofiPlan.entries.find((entry) => entry.block === "channel_output_format")?.params?.targetSeconds,
  YOUTUBE_OUTPUT_FORMATS.music_loop_landscape.defaultSeconds,
  "legacy three-minute LoFi probes must migrate into the separate two-hour output-format profile",
);
assert.equal(
  lofiPlan.entries.find((entry) => entry.block === "assemble")?.params?.durationSec,
  undefined,
  "music assembly must read duration from channel_output_format rather than own it",
);
assert.equal(lofiPlan.compilation.videoRenderBinding.required, true);
assert.equal(lofiPlan.compilation.videoRenderBinding.compliant, true);
assert.deepEqual(
  lofiPlan.compilation.videoRenderBinding.selectedProviderExecutables,
  ["keyframes", "loop_clips"],
);

const secondPass = planChannelPipelineUpgrade(lofiPlan.entries);
assert.equal(secondPass.changed, false, "the persisted upgrade must be idempotent");
assert.deepEqual(secondPass.entries, lofiPlan.entries);

// Old saved pipelines may have category references but no independent output
// module. Upgrade must keep those references separate and let the output
// module use cross-category successful-channel evidence when the category
// reference has no primary delivery pattern of its own.
const crimeReferences = [youtubeContentBenchmark("fern")];
const legacyCrimeWithDuration: PipelineEntry[] = [
  ...liveWhiteboard,
  { block: "channel_format_identity", params: { standard: { goldenReferences: crimeReferences } } },
  { block: "length_check", params: { minSeconds: 300, maxSeconds: 300 } },
];
const legacyCrimePlan = planChannelPipelineUpgrade(legacyCrimeWithDuration);
const migratedOutputParams = legacyCrimePlan.entries.find((entry) => entry.block === "channel_output_format")?.params;
assert.equal(migratedOutputParams?.formatId, "long_landscape");
assert.deepEqual(
  migratedOutputParams?.successfulChannelIds,
  youtubePrimaryOutputBenchmarkIds(),
  "when the crime reference does not define delivery shape, the independent module receives the successful cross-category channel cohort",
);
assert(
  Array.isArray(migratedOutputParams?.selectionEvidenceChannelIds)
    && migratedOutputParams.selectionEvidenceChannelIds.length > 1,
  "the migrated decision records the successful-channel patterns that selected the output shape",
);
assert.deepEqual(
  migratedOutputParams?.contentBenchmarkReferences,
  crimeReferences,
  "cross-category delivery evidence must not replace the category-specific crime reference",
);
const migratedAgain = planChannelPipelineUpgrade(legacyCrimePlan.entries);
assert.equal(migratedAgain.changed, false, "benchmark-aware format metadata survives repeat upgrades");
assert.deepEqual(migratedAgain.entries, legacyCrimePlan.entries);

console.log("CHANNEL PIPELINE UPGRADE TESTS PASS");
