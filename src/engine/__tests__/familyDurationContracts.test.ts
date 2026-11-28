import assert from "node:assert/strict";
import {
  clampFamilyEpisodeLengthMinutes,
  familyDurationContract,
  familyEpisodeLengthError,
  familyTimeScalingContract,
  FAMILIES,
  resolveFamilyEpisodeLengthSeconds,
  type FamilyKey,
} from "@/engine/families";
import { designPipeline, enforceLengthContract } from "@/engine/designer";
import { resolveChannelOutputFormat, YOUTUBE_OUTPUT_FORMATS } from "@/engine/channelOutputFormat";
import { LOFI_PIPELINE } from "@/trigger/blocks/lofiBlocks";
import type { PipelineEntry } from "@/engine/types";
import { DEFAULT_LTX_STYLE_ID, getLtxStyle } from "@/engine/ltxStylePresets";

function corrupt(
  pipeline: readonly PipelineEntry[],
  blocks: readonly string[],
): PipelineEntry[] {
  return pipeline.map((entry) => blocks.includes(entry.block)
    ? { ...entry, params: { ...(entry.params ?? {}), targetSeconds: 999, panels: 999, minSeconds: 999, maxSeconds: 999, durationSec: 999, trackCount: 99, segmentCount: 99, clipDurationSec: 3, loopMode: "boomerang" } }
    : entry,
  );
}

function params(pipeline: readonly PipelineEntry[], block: string): Record<string, unknown> {
  const entry = pipeline.find((candidate) => candidate.block === block);
  assert(entry, `expected ${block} in designed pipeline`);
  return (entry.params ?? {}) as Record<string, unknown>;
}

// Retained family duration records are compatibility metadata. The selected
// output module—not a content family—chooses the actual pipeline shape/time.
for (const family of Object.keys(FAMILIES) as FamilyKey[]) {
  const contract = familyDurationContract(family);
  const scaling = familyTimeScalingContract(family);
  assert.ok(scaling, `${family} must declare how source duration becomes final duration`);

  assert.equal(
    resolveFamilyEpisodeLengthSeconds(family, undefined),
    contract.defaultSeconds,
    `${family} must use its authored default when no duration is supplied`,
  );
  assert.equal(
    familyEpisodeLengthError(family, contract.minimumSeconds / 60),
    undefined,
    `${family} must accept its minimum episode duration`,
  );
  assert.equal(
    familyEpisodeLengthError(family, contract.maximumSeconds / 60),
    undefined,
    `${family} must accept its maximum episode duration`,
  );
  assert.match(
    familyEpisodeLengthError(family, (contract.minimumSeconds - 1) / 60) ?? "",
    /supports|needs a positive/,
    `${family} must reject a duration below its capability window`,
  );
  assert.match(
    familyEpisodeLengthError(family, (contract.maximumSeconds + 1) / 60) ?? "",
    /supports/,
    `${family} must reject a duration above its capability window`,
  );

  const clamped = clampFamilyEpisodeLengthMinutes(family, 10_000) * 60;
  assert.equal(
    clamped,
    contract.maximumSeconds,
    `${family} wizard clamp must never advertise a duration the compiler cannot honor`,
  );
}

assert.throws(
  () => resolveChannelOutputFormat({ formatId: "short_vertical", targetSeconds: 181 }),
  /target must be 15–180 seconds/,
  "the selected Shorts output profile rejects durations outside the platform contract",
);
const boundedCinematic = designPipeline({ family: "cinematic", outputFormatId: "long_landscape", targetSeconds: 180 });
assert.equal(boundedCinematic.productionReady, false, "the unavailable Novita runtime must remain fail-closed");
assert.ok(boundedCinematic.compilation, "the selected output contract must compile for exact cost planning");
assert.deepEqual(
  {
    minSeconds: params(boundedCinematic.pipeline, "length_check").minSeconds,
    maxSeconds: params(boundedCinematic.pipeline, "length_check").maxSeconds,
  },
  { minSeconds: 108, maxSeconds: 324 },
  "the selected three-minute output profile controls the cinematic final length gate",
);

{
  const shorts = designPipeline({ family: "shorts", outputFormatId: "short_vertical", targetSeconds: 50 });
  assert.deepEqual(
    {
      minSeconds: params(shorts.pipeline, "length_check").minSeconds,
      maxSeconds: params(shorts.pipeline, "length_check").maxSeconds,
    },
    { minSeconds: 30, maxSeconds: 90 },
    "the independent output profile sets a bounded gate around its 50-second target",
  );
  const repaired = enforceLengthContract(
    corrupt(shorts.pipeline, ["topic_select", "script_gen", "length_check"]),
    shorts.episodeLengthSeconds,
    "shorts",
  ).pipeline;
  assert.equal(params(repaired, "topic_select").targetSeconds, 50);
  assert.equal(params(repaired, "script_gen").maxSeconds, 50);
  assert.deepEqual(
    {
      minSeconds: params(repaired, "length_check").minSeconds,
      maxSeconds: params(repaired, "length_check").maxSeconds,
    },
    { minSeconds: 30, maxSeconds: 90 },
    "the post-architect repair pass must preserve the selected output-profile envelope",
  );
}

const documentary = designPipeline({
  family: "documentary_collage_short",
  outputFormatId: "short_vertical",
  targetSeconds: 52,
});
assert.equal(documentary.episodeLengthSeconds, 52);
for (const block of ["documentary_source_plan", "topic_select", "script_gen", "short_strategy", "documotion_short"]) {
  const entry = documentary.pipeline.find((candidate) => candidate.block === block);
  assert.equal(
    Number(entry?.params?.[block === "script_gen" ? "maxSeconds" : "targetSeconds"]),
    52,
    `documentary ${block} must use the legal requested 52-second editorial window`,
  );
}

// The final coordinator reapplies this law after all synthesis/customization.
// Exercise deliberately corrupted legal entries: a renderer must never inherit
// an unrelated target length merely because an upstream module was customized.
{
  const repaired = enforceLengthContract(
    corrupt(documentary.pipeline, ["documentary_source_plan", "topic_select", "short_strategy", "documotion_short", "length_check"]),
    documentary.episodeLengthSeconds,
    "documentary_collage_short",
  ).pipeline;
  assert.equal(params(repaired, "documentary_source_plan").targetSeconds, 52);
  assert.equal(params(repaired, "topic_select").targetSeconds, 52);
  assert.equal(params(repaired, "short_strategy").targetSeconds, 52);
  assert.equal(params(repaired, "documotion_short").targetSeconds, 52);
  assert.deepEqual(
    { minSeconds: params(repaired, "length_check").minSeconds, maxSeconds: params(repaired, "length_check").maxSeconds },
    { minSeconds: 31, maxSeconds: 94 },
    "documentary duration QA follows the independently selected Shorts output profile",
  );
}

{
  const comic = designPipeline({ family: "comic", lengthMinutes: 176 / 60 });
  const repaired = enforceLengthContract(
    corrupt(comic.pipeline, ["topic_select", "motion_comic"]),
    comic.episodeLengthSeconds,
    "comic",
  ).pipeline;
  assert.equal(params(repaired, "topic_select").targetSeconds, 176);
  assert.equal(params(repaired, "motion_comic").targetSeconds, 176);
  assert.equal(params(repaired, "motion_comic").panels, 8);
}

{
  const quiz = designPipeline({ family: "quizyear", outputFormatId: "long_landscape", targetSeconds: 180 });
  const repaired = enforceLengthContract(
    corrupt(quiz.pipeline, ["quiz_year"]),
    quiz.episodeLengthSeconds,
    "quizyear",
  ).pipeline;
  assert.equal(quiz.episodeLengthSeconds, 180);
  assert.ok(
    repaired.some((entry) => entry.block === "quiz_topic_plan"),
    "the fixed-cadence QuizYear route owns a deterministic curated planner instead of topic_select",
  );
  assert.equal(
    repaired.some((entry) => entry.block === "topic_select"),
    false,
    "the no-Gemini QuizYear route must not retain generic topic selection",
  );
  assert.equal(params(repaired, "quiz_year").targetSeconds, 180);
}

{
  const lofi = designPipeline({ family: "music_loop", lengthMinutes: 120 });
  const rawLofiKeyframes = LOFI_PIPELINE.find((entry) => entry.block === "keyframes") as
    { params?: Record<string, unknown> } | undefined;
  const rawLofiAssembly = LOFI_PIPELINE.find((entry) => entry.block === "assemble") as
    { params?: Record<string, unknown> } | undefined;
  assert.equal(rawLofiKeyframes?.params?.aspectRatio, undefined,
    "the Lo-Fi content template must not choose output geometry");
  assert.equal(rawLofiAssembly?.params?.durationSec, undefined,
    "the Lo-Fi content template must not choose final runtime");
  const repaired = enforceLengthContract(
    corrupt(lofi.pipeline, ["topic_select", "loop_clips", "assemble", "music"]),
    lofi.episodeLengthSeconds,
    "music_loop",
  ).pipeline;
  assert.equal(lofi.episodeLengthSeconds, 7_200);
  assert.equal(params(repaired, "topic_select").targetSeconds, 7_200);
  assert.equal(params(repaired, "assemble").durationSec, undefined,
    "assembly gets its final runtime only from the independent output-format module");
  assert.equal(params(repaired, "channel_output_format").targetSeconds, 7_200);
  assert.equal(params(repaired, "music").trackCount, 8);
  assert.deepEqual(
    {
      segmentCount: params(repaired, "loop_clips").segmentCount,
      clipDurationSec: params(repaired, "loop_clips").clipDurationSec,
      loopMode: params(repaired, "loop_clips").loopMode,
    },
    { segmentCount: 2, clipDurationSec: 15, loopMode: "flf2v" },
    "music-loop source media must remain a sealed 2×15s unit after architect repair",
  );
  assert.deepEqual(familyTimeScalingContract("music_loop"), {
    method: "stream_loop",
    finalDurationSource: "episode_contract",
    sourceSegmentCount: 2,
    sourceSegmentSeconds: 15,
    sourceUnitSeconds: 30,
    loopMode: "flf2v",
    seamMaximumDiff: 0.12,
    assembly: "ffmpeg_stream_loop",
  });
  assert.equal(resolveFamilyEpisodeLengthSeconds("music_loop", 60), 3_600);
  assert.equal(resolveFamilyEpisodeLengthSeconds("music_loop", 480), 28_800);
  assert.throws(() => resolveFamilyEpisodeLengthSeconds("music_loop", 59), /supports 1 hr–8 hr/);
  assert.throws(() => resolveFamilyEpisodeLengthSeconds("music_loop", 481), /supports 1 hr–8 hr/);
}

{
  const narrated = designPipeline({ family: "narrated_stock", lengthMinutes: 10 });
  const repaired = enforceLengthContract(
    corrupt(narrated.pipeline, ["topic_select", "director_brief"]),
    narrated.episodeLengthSeconds,
    "narrated_stock",
  ).pipeline;
  assert.equal(params(repaired, "topic_select").targetSeconds, 600);
  assert.equal(params(repaired, "director_brief").targetSeconds, 600);
}

assert.equal(YOUTUBE_OUTPUT_FORMATS.long_landscape.defaultSeconds, 180);
assert.doesNotThrow(
  () => designPipeline({ family: "quizyear", outputFormatId: "short_vertical", targetSeconds: 90 }),
  "the quiz content family can be paired with a different independently selected output profile",
);

// --- Wave: cinematic family LTX style-id wiring ---------------------------
// The gen_footage render path uses FAMILIES.cinematic.styleId as its safe
// fallback. A channel's sealed visual identity may now select a different,
// explicit LTX treatment only when one clear registry match exists; existing
// or ambiguous channels retain this historical default.
assert.equal(
  FAMILIES.cinematic.styleId,
  "cinematic_heist_noir",
  "the cinematic family must default to its historical LTX visual-style preset",
);
assert.equal(
  FAMILIES.cinematic.styleId,
  DEFAULT_LTX_STYLE_ID,
  "the cinematic family's default style must stay the LTX registry's own DEFAULT_LTX_STYLE_ID",
);
assert.equal(
  getLtxStyle(FAMILIES.cinematic.styleId).id,
  "cinematic_heist_noir",
  "FAMILIES.cinematic.styleId must resolve through getLtxStyle to a valid, matching LtxStyleDef",
);
// No other family has a catalog-owned LTX visual default. Individual admitted
// modules may carry a sealed runtime style selection, but the family catalog
// must not guess one for them.
for (const family of Object.keys(FAMILIES) as FamilyKey[]) {
  if (family === "cinematic") continue;
  assert.equal(
    FAMILIES[family].styleId,
    undefined,
    `${family} does not render through the LTX I2V contract yet and must not carry a styleId`,
  );
}

console.log("family duration contract test passed");
