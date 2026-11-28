import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ARCHETYPES } from "@/engine/archetypes";
import { designPipelineCore } from "@/engine/designerCore";
import { channelPipelinePreviewInputFromDesign } from "@/engine/channelPipelinePreview.server";
import { GOLDEN_MODULES } from "@/engine/golden";
import {
  buildChannelVideoIdentityContract,
  channelFormatModuleFindings,
  channelFormatPromptGuidance,
  channelFormatQualityFindings,
  channelFormatReferenceCriterion,
  channelFormatStandard,
  YOUTUBE_CHANNEL_FORMAT_STANDARDS,
} from "@/engine/channelFormatStandards";
import { buildChannelProfile, parseFrozenChannelProfile } from "@/engine/channelProfile";
import { channelFormatIdentity } from "@/trigger/blocks/channelFormatIdentity";
import {
  channelOutputFormat,
  channelOutputFormatPromptGuidance,
  recommendChannelOutputFormat,
  resolveChannelOutputFormat,
  YOUTUBE_OUTPUT_FORMATS,
} from "@/engine/channelOutputFormat";
import {
  channelOutputFormatAdmissionFindings,
  channelOutputFormatCapabilitiesForFamily,
  channelOutputFormatDurationRangeForFamily,
} from "@/engine/channelOutputFormatAdmission";
import { formatPreflight } from "@/engine/creative/selectFormat";
import {
  YOUTUBE_CHANNEL_BENCHMARKS,
  youtubeBenchmarkIdsFromReferences,
  youtubePrimaryOutputBenchmarkIds,
  type YoutubeChannelBenchmarkRecord,
  youtubeContentBenchmark,
  youtubeOutputBenchmarks,
} from "@/engine/youtubeChannelBenchmarks";
import { registerAllBlocks } from "@/engine/blocks";
import type { StageContext } from "@/engine/types";

const families = Object.keys(YOUTUBE_CHANNEL_FORMAT_STANDARDS) as (keyof typeof YOUTUBE_CHANNEL_FORMAT_STANDARDS)[];
registerAllBlocks();

const benchmarkRows = Object.values(YOUTUBE_CHANNEL_BENCHMARKS) as readonly YoutubeChannelBenchmarkRecord[];
assert.equal(new Set(benchmarkRows.map(({ url }) => url)).size, benchmarkRows.length, "each channel identity has one canonical registry row");
assert(benchmarkRows.every(({ name, url }) => name.length > 0 && url.startsWith("https://www.youtube.com/")));
assert(benchmarkRows.every((row) =>
  (!row.content || row.content.benchmarkTraits.length > 0)
  && Object.values(row.output ?? {}).every((reference) => reference.benchmarkTraits.length > 0),
), "each channel facet has its own non-empty traits");
assert(Object.isFrozen(YOUTUBE_CHANNEL_BENCHMARKS) && Object.isFrozen(YOUTUBE_CHANNEL_BENCHMARKS.tedEd.output?.short_vertical?.benchmarkTraits));
assert.deepEqual(
  youtubeOutputBenchmarks("short_vertical").map(({ name }) => name),
  ["Alan Chikin Chow", "TED-Ed", "The Infographics Show", "Mark Rober", "MrBeast"],
  "short output benchmarks come from the shared channel registry",
);
assert.deepEqual(
  youtubeOutputBenchmarks("short_vertical").map(({ benchmarkId }) => benchmarkId),
  ["alanChikinChow", "tedEd", "infographicsShow", "markRober", "mrBeast"],
  "every successful-channel format example has a stable registry identity",
);
assert.deepEqual(
  youtubeContentBenchmark("tedEd").benchmarkTraits,
  YOUTUBE_CHANNEL_BENCHMARKS.tedEd.content?.benchmarkTraits,
  "content examples resolve from the same record without borrowing output traits",
);
assert.notDeepEqual(
  youtubeContentBenchmark("tedEd").benchmarkTraits,
  youtubeOutputBenchmarks("short_vertical").find(({ name }) => name === "TED-Ed")?.benchmarkTraits,
  "a shared channel can inform content and output with separately scoped traits",
);
assert.match(youtubeContentBenchmark("fern").appliesWhen ?? "", /Crime/);
assert.equal(
  youtubeOutputBenchmarks("long_landscape").some(({ name }) => name === "Fern"),
  false,
  "crime-only Fern must never leak into a general output-format reference set",
);
assert.notEqual(
  YOUTUBE_CHANNEL_BENCHMARKS.historyDose.url,
  YOUTUBE_CHANNEL_BENCHMARKS.historyMatters.url,
  "History Dose and History Matters remain separate channel identities",
);
assert.throws(() => youtubeContentBenchmark("missing" as never), /unknown YouTube channel benchmark/);
assert.throws(() => youtubeOutputBenchmarks("missing" as never), /unknown YouTube output format/);

assert.equal(families.length, 12, "every selectable family has a channel-format standard");
for (const family of families) {
  const standard = channelFormatStandard(family);
  assert.ok(standard.taxonomy.categoryId && standard.taxonomy.subcategoryId);
  assert.ok(standard.taxonomy.relevantInputs.length > 0);
  assert(standard.audienceOutcome.length > 0);
  assert.equal("lengthSeconds" in standard, false, `${family} content standard must not own duration`);
  assert.equal("aspectRatio" in standard, false, `${family} content standard must not own aspect ratio`);
  assert.equal(
    standard.taxonomy.relevantInputs.some((value) => /\b(duration|aspect ratio|runtime)\b/i.test(value)),
    false,
    `${family} content taxonomy must leave delivery duration and aspect ratio to channel_output_format`,
  );
  assert(standard.goldenReferences.length > 0);
  assert(standard.goldenReferences.every((reference) => reference.benchmarkTraits.length > 0));
  assert(standard.unacceptable.length > 0);

  const designed = designPipelineCore({
    family,
    generationProfile: "draft",
    // This legacy renderer only admits portrait output; the format is an
    // explicit module input rather than an implicit family default.
    ...(family === "documentary_collage_short" ? { outputFormatIntent: "quick_takeaway" as const } : {}),
  });
  assert.equal(designed.pipeline[0]?.block, channelOutputFormat.id, `${family} auto pipeline starts with independent output-format module`);
  assert.equal("family" in (designed.pipeline[0]?.params ?? {}), false, `${family} output module must not depend on content family`);
  assert.equal(designed.pipeline[1]?.block, channelFormatIdentity.id, `${family} identity follows resolved output format`);
  assert.deepEqual(designed.pipeline[1]?.params?.standard, standard, `${family} selection carries canonical standard`);
  const outputFormatParams = designed.pipeline[0]?.params ?? {};
  assert.deepEqual(
    outputFormatParams.successfulChannelIds,
    family === "sleep"
      ? youtubePrimaryOutputBenchmarkIds()
      : youtubeBenchmarkIdsFromReferences(standard.goldenReferences),
    `${family} sends the channel cohort that actually informed output shape to the independent format module`,
  );
  assert.deepEqual(
    outputFormatParams.contentBenchmarkReferences,
    standard.goldenReferences,
    `${family} keeps category references separate even when another channel cohort guides output shape`,
  );
  const outputDecision = recommendChannelOutputFormat({
    formatId: outputFormatParams.formatId as keyof typeof YOUTUBE_OUTPUT_FORMATS,
    targetSeconds: Number(outputFormatParams.targetSeconds),
    ...(typeof outputFormatParams.intent === "string"
      ? { intent: outputFormatParams.intent as "quick_takeaway" | "complete_story" | "full_episode" | "listening_session" }
      : {}),
    decisionBasis: outputFormatParams.decisionBasis as "service_default" | "output_intent" | "explicit_format" | "requested_duration" | "successful_channel_patterns" | "renderer_compatibility",
    successfulChannelIds: outputFormatParams.successfulChannelIds as ReturnType<typeof youtubeBenchmarkIdsFromReferences>,
    selectionEvidenceChannelIds: outputFormatParams.selectionEvidenceChannelIds as ReturnType<typeof youtubeBenchmarkIdsFromReferences>,
    contentBenchmarkReferences: standard.goldenReferences,
    supportedFormatIds: channelOutputFormatCapabilitiesForFamily(family),
    supportedDurationRange: channelOutputFormatDurationRangeForFamily(family),
  });
  assert.equal(outputDecision.targetSeconds, designed.episodeLengthSeconds, `${family} resolves one output duration through the format module`);
  const durationRange = channelOutputFormatDurationRangeForFamily(family);
  if (durationRange) {
    assert(outputDecision.targetSeconds >= durationRange.minimumSeconds && outputDecision.targetSeconds <= durationRange.maximumSeconds,
      `${family} output module selects a duration supported by its renderer`);
  }
  assert.equal(
    outputDecision.aspectRatio,
    YOUTUBE_OUTPUT_FORMATS[outputDecision.formatId].aspectRatio,
    `${family} format geometry is owned by the format module`,
  );
  assert.equal(outputDecision.decision.basis, outputFormatParams.decisionBasis, `${family} records the decision made by the output-format module`);
  assert.deepEqual(
    outputDecision.decision.selectionEvidenceChannelIds,
    outputFormatParams.selectionEvidenceChannelIds,
    `${family} preserves only the successful-channel patterns that actually selected its output profile`,
  );
  assert(
    ["service_default", "output_intent", "explicit_format", "explicit_length", "successful_channel_patterns", "renderer_compatibility"].includes(outputDecision.decision.basis),
    `${family} records the separate output module's decision source`,
  );
  assert(outputDecision.decision.outputReferenceChannels.length > 0, `${family} output selection includes successful-channel examples`);
  assert.deepEqual(outputDecision.decision.contentReferenceChannels, standard.goldenReferences.map(({ name }) => name));
  assert.deepEqual(
    designed.pipeline[0]?.params?.contentBenchmarkReferences,
    standard.goldenReferences,
    `${family} supplies its category/subcategory references to the separate output module`,
  );
  assert.deepEqual(channelFormatModuleFindings(family, designed.pipeline.map((entry) => entry.block)), [], `${family} creator selected required existing modules`);
  const pipelineModules = designed.pipeline.map((entry) => entry.block);
  const qaIndex = pipelineModules.indexOf("qa_visual");
  const uploadIndex = pipelineModules.indexOf("upload_draft");
  assert(qaIndex > 0, `${family} creator includes the final channel-format QA stage`);
  assert(uploadIndex < 0 || qaIndex < uploadIndex, `${family} channel-format QA runs before upload`);
  assert(channelFormatModuleFindings(family, []).some((finding) => finding.endsWith("channel_format_identity")), `${family} requires its stable identity module`);
  assert(channelFormatModuleFindings(family, ["channel_format_identity"]).some((finding) => finding.endsWith("qa_visual")), `${family} cannot omit reference and identity QA`);

  const identity = buildChannelVideoIdentityContract({
    family,
    channelName: "Test channel",
    recurringCharacterIds: ["host-main", "helper-01"],
    outputFormat: outputDecision as unknown as Readonly<Record<string, unknown>>,
  });
  assert.deepEqual(identity.recurringCharacterIds, ["host-main", "helper-01"]);
  assert.equal(identity.visualIdentity, standard.recurringCharacters);
  assert.match(String(identity.consistencyRule), /every scene and every episode/);
  assert.deepEqual(identity.standard, standard);
  assert.deepEqual(identity.references, standard.goldenReferences);
  assert.equal(
    (identity.outputFormat as { formatId: string }).formatId,
    outputDecision.formatId,
    "identity freezes the separately selected pipeline output profile",
  );
  assert.ok((identity.outputFormat as { benchmarkReferences: unknown[] }).benchmarkReferences.length > 0);
  assert.deepEqual(
    (identity.outputFormat as { contentBenchmarkReferences: unknown[] }).contentBenchmarkReferences,
    standard.goldenReferences,
    `${family} content references remain separate from output-shape references`,
  );
  const outputGuidance = channelOutputFormatPromptGuidance(identity.outputFormat) ?? "";
  assert.match(outputGuidance, /broad structural guidance only/);
  for (const reference of standard.goldenReferences) assert(outputGuidance.includes(reference.name));
  assert.match(channelFormatPromptGuidance(identity) ?? "", new RegExp(family));
  const criterion = channelFormatReferenceCriterion(family, identity);
  assert.match(criterion.criterion, /Compare every sampled broad-review batch/);
  assert.match(criterion.criterion, /frozen channel visual identity/);
  assert.match(criterion.criterion, new RegExp(standard.taxonomy.categoryLabel));
  assert.match(criterion.criterion, /Do not imitate specific creative expression/);
  assert.match(criterion.criterion, /Output-format reference channels/);
  assert(standard.goldenReferences.every(({ url, benchmarkTraits }) =>
    criterion.criterion.includes(url) && benchmarkTraits.every((trait) => criterion.criterion.includes(trait)),
  ));

  assert.deepEqual(channelFormatQualityFindings({
    family,
    durationSeconds: Number((identity.outputFormat as { targetSeconds: number }).targetSeconds),
    aspectRatio: String((identity.outputFormat as { aspectRatio: string }).aspectRatio),
    outputFormat: identity.outputFormat as { minimumSeconds: number; maximumSeconds: number; aspectRatio: string },
    captionReviewed: true,
    musicDescription: standard.music,
  }), [], `${family} QA reads the canonical format standard`);
  assert(channelFormatQualityFindings({
    family,
    durationSeconds: 99_999,
    aspectRatio: "4:3",
    outputFormat: identity.outputFormat as { minimumSeconds: number; maximumSeconds: number; aspectRatio: string },
    captionReviewed: false,
    musicDescription: "",
  }).length >= 4);
}

const shortFamilyDefault = designPipelineCore({ family: "shorts", generationProfile: "draft" }).pipeline[0]?.params;
const storyFamilyDefault = designPipelineCore({ family: "narrated_stock", generationProfile: "draft" }).pipeline[0]?.params;
assert.equal(shortFamilyDefault?.formatId, "short_vertical", "successful Shorts-channel references guide the standalone format module");
assert.equal(storyFamilyDefault?.formatId, "long_landscape", "successful long-form references guide the standalone format module");
assert.equal(shortFamilyDefault?.decisionBasis, "successful_channel_patterns");
assert.equal(storyFamilyDefault?.decisionBasis, "successful_channel_patterns");
const loreFamilyDefault = designPipelineCore({ family: "loreshort", generationProfile: "draft" }).pipeline[0]?.params;
assert.equal(loreFamilyDefault?.formatId, "landscape_3_7_min");
assert.equal(loreFamilyDefault?.targetSeconds, 180);
assert.equal(loreFamilyDefault?.decisionBasis, "successful_channel_patterns");
const sleepStandard = channelFormatStandard("sleep");
const sleepDecision = recommendChannelOutputFormat({
  successfulChannelIds: youtubeBenchmarkIdsFromReferences(sleepStandard.goldenReferences),
  contentBenchmarkReferences: sleepStandard.goldenReferences,
});
assert.equal(sleepDecision.decision.basis, "successful_channel_patterns");
assert.ok(sleepDecision.decision.successfulChannelNames.includes("Veritasium"));
assert.deepEqual(sleepDecision.decision.successfulChannelIds, youtubePrimaryOutputBenchmarkIds());
assert.deepEqual(sleepDecision.contentBenchmarkReferences, sleepStandard.goldenReferences);
const sleepFamilyDefault = designPipelineCore({ family: "sleep", generationProfile: "draft" }).pipeline[0]?.params;
assert.equal(sleepFamilyDefault?.decisionBasis, "successful_channel_patterns");
assert.deepEqual(sleepFamilyDefault?.successfulChannelIds, youtubePrimaryOutputBenchmarkIds());
assert.deepEqual(sleepFamilyDefault?.contentBenchmarkReferences, sleepStandard.goldenReferences);

for (const [archetypeKey, archetype] of Object.entries(ARCHETYPES)) {
  for (const entry of archetype.pipeline) {
    if (["script_gen", "topic_select", "short_strategy", "documotion_short", "lore_short", "quiz_year"].includes(entry.block)) {
      assert.equal(entry.params?.["maxSeconds"], undefined, `${archetypeKey}/${entry.block} cannot hardcode output duration`);
      assert.equal(entry.params?.["targetSeconds"], undefined, `${archetypeKey}/${entry.block} cannot hardcode output duration`);
    }
    if (entry.block === "assemble") {
      assert.equal(entry.params?.["durationSec"], undefined, `${archetypeKey}/assemble cannot hardcode output duration`);
    }
    if (["stock_footage", "entity_imagery", "intro_card", "quote_overlays", "timeline_assemble", "scene_compiler"].includes(entry.block)) {
      assert.equal(entry.params?.["aspect"], undefined, `${archetypeKey}/${entry.block} cannot hardcode output aspect ratio`);
    }
    if (entry.block === "keyframes") {
      assert.equal(entry.params?.["aspectRatio"], undefined, `${archetypeKey}/keyframes cannot hardcode output aspect ratio`);
    }
  }
}

assert.deepEqual(
  resolveChannelOutputFormat({ formatId: "landscape_3_7_min", targetSeconds: 300 }),
  resolveChannelOutputFormat({ formatId: "landscape_3_7_min", targetSeconds: 300 }),
  "the reusable output contract resolves without a family or renderer lookup",
);
assert.equal(resolveChannelOutputFormat({ formatId: "landscape_3_7_min", targetSeconds: 300 }).aspectRatio, "16:9");
const recommendedStory = recommendChannelOutputFormat({
  formatId: "landscape_3_7_min",
  targetSeconds: 300,
  successfulChannelIds: youtubeBenchmarkIdsFromReferences(channelFormatStandard("loreshort").goldenReferences),
  contentBenchmarkReferences: channelFormatStandard("loreshort").goldenReferences,
});
assert.equal(recommendedStory.decision.basis, "explicit_format");
assert.deepEqual(recommendedStory.decision.selectionEvidenceChannelIds, [],
  "an explicit profile is not misreported as a channel-selected format");
assert.ok(recommendedStory.decision.outputReferenceChannels.includes("History Matters"));
assert.ok(recommendedStory.decision.contentReferenceChannels.includes("History Dose"));
assert.match(recommendedStory.decision.rationale, /History Matters/);
assert.match(recommendedStory.decision.rationale, /History Dose/);
assert.match(recommendedStory.decision.rationale, /not view-performance guarantees/);
const storyPatternDefault = recommendChannelOutputFormat({
  successfulChannelIds: youtubeBenchmarkIdsFromReferences(channelFormatStandard("loreshort").goldenReferences),
  contentBenchmarkReferences: channelFormatStandard("loreshort").goldenReferences,
});
assert.equal(storyPatternDefault.formatId, "landscape_3_7_min");
assert.equal(storyPatternDefault.targetSeconds, 180);
assert.equal(storyPatternDefault.decision.basis, "successful_channel_patterns");
assert.deepEqual(
  [...storyPatternDefault.decision.selectionEvidenceChannelIds].sort(),
  ["historyDose", "historyMatters"],
  "the output module records the successful lore channels that actually voted for 3–7 minute landscape",
);
assert.match(storyPatternDefault.decision.rationale, /History Dose, History Matters/);
assert.match(storyPatternDefault.decision.rationale, /not view-performance guarantees/);
assert.match(channelOutputFormatPromptGuidance(storyPatternDefault) ?? "", /\[historyMatters\]/,
  "the format prompt carries a stable benchmark ID alongside each successful-channel example");
assert.throws(() => recommendChannelOutputFormat({
  formatId: "long_landscape",
  successfulChannelIds: ["historyDose"],
  selectionEvidenceChannelIds: ["veritasium"],
}), /must be included in the successful-channel cohort/,
"a frozen format decision cannot claim a channel that was not part of its benchmark cohort");
const globalSuccessfulChannelsChooseAutomaticDelivery = recommendChannelOutputFormat({});
assert.equal(globalSuccessfulChannelsChooseAutomaticDelivery.formatId, "long_landscape");
assert.equal(globalSuccessfulChannelsChooseAutomaticDelivery.decision.basis, "successful_channel_patterns");
assert.ok(globalSuccessfulChannelsChooseAutomaticDelivery.decision.successfulChannelNames.includes("Veritasium"));
assert.ok(globalSuccessfulChannelsChooseAutomaticDelivery.decision.successfulChannelNames.includes("History Matters"));
assert.ok(globalSuccessfulChannelsChooseAutomaticDelivery.decision.selectionEvidenceChannelNames.includes("Veritasium"));
assert.deepEqual(
  [...globalSuccessfulChannelsChooseAutomaticDelivery.decision.selectionEvidenceChannelIds].sort(),
  youtubePrimaryOutputBenchmarkIds()
    .filter((id) => (YOUTUBE_CHANNEL_BENCHMARKS[id] as YoutubeChannelBenchmarkRecord).output?.long_landscape?.primaryForChannel)
    .sort(),
  "when a category has no format pattern, the module records the cross-category primary cohort that voted for its selection",
);
assert.match(globalSuccessfulChannelsChooseAutomaticDelivery.decision.rationale, /selected successful-channel examples/);
const explicitIntentUsesIntentBeforeGlobalBenchmarks = recommendChannelOutputFormat({ intent: "complete_story" });
assert.equal(explicitIntentUsesIntentBeforeGlobalBenchmarks.decision.basis, "output_intent");
assert.deepEqual(explicitIntentUsesIntentBeforeGlobalBenchmarks.decision.successfulChannelIds, []);
assert.deepEqual(explicitIntentUsesIntentBeforeGlobalBenchmarks.decision.selectionEvidenceChannelIds, []);
const contentReferencesCanChooseDelivery = recommendChannelOutputFormat({
  contentBenchmarkReferences: channelFormatStandard("loreshort").goldenReferences,
});
assert.equal(contentReferencesCanChooseDelivery.formatId, "landscape_3_7_min");
assert.equal(contentReferencesCanChooseDelivery.decision.basis, "successful_channel_patterns");
assert.deepEqual(
  [...contentReferencesCanChooseDelivery.decision.selectionEvidenceChannelIds].sort(),
  ["historyDose", "historyMatters"],
  "the standalone module derives its format-voting cohort from the selected content references when IDs are not separately supplied",
);
assert.ok(contentReferencesCanChooseDelivery.decision.contentReferenceChannels.includes("History Dose"));
assert.ok(contentReferencesCanChooseDelivery.decision.outputReferenceChannels.includes("History Matters"),
  "content-category references can choose delivery shape while the output profile retains its own successful-channel examples");
const storyDurationPattern = recommendChannelOutputFormat({
  targetSeconds: 300,
  successfulChannelIds: youtubeBenchmarkIdsFromReferences(channelFormatStandard("loreshort").goldenReferences),
  contentBenchmarkReferences: channelFormatStandard("loreshort").goldenReferences,
});
assert.equal(storyDurationPattern.formatId, "landscape_3_7_min", "successful lore-channel patterns choose between profiles that fit the requested duration");
assert.equal(storyDurationPattern.targetSeconds, 300, "the reference-based format choice preserves the requested exact runtime");
assert.equal(storyDurationPattern.aspectRatio, "16:9");
assert.equal(storyDurationPattern.decision.basis, "requested_duration");
assert.match(storyDurationPattern.decision.rationale, /exact requested duration is retained/);
assert.match(storyDurationPattern.decision.rationale, /History Dose, History Matters/);
const rendererLimitedStoryDuration = recommendChannelOutputFormat({
  targetSeconds: 300,
  successfulChannelIds: youtubeBenchmarkIdsFromReferences(channelFormatStandard("loreshort").goldenReferences),
  contentBenchmarkReferences: channelFormatStandard("loreshort").goldenReferences,
  supportedFormatIds: ["long_landscape"],
});
assert.equal(rendererLimitedStoryDuration.formatId, "long_landscape", "channel references never override real renderer format capability");
assert.equal(rendererLimitedStoryDuration.targetSeconds, 300);
assert.throws(
  () => recommendChannelOutputFormat({ supportedFormatIds: [] }),
  /renderer declares no supported YouTube output formats/,
  "an empty renderer capability set must not silently expand to every output profile",
);
assert.throws(
  () => recommendChannelOutputFormat({ supportedFormatIds: ["unknown" as never] }),
  /renderer declares unknown YouTube output format unknown/,
  "invalid renderer capability declarations must fail before a channel profile is selected",
);
assert.throws(
  () => recommendChannelOutputFormat({ formatId: "unknown" as never }),
  /unknown YouTube output format unknown/,
  "persisted or API-provided format ids must be validated at the module boundary",
);
const unsupportedRendererDuration = recommendChannelOutputFormat({
  targetSeconds: 500,
  supportedFormatIds: ["short_vertical"],
});
assert.equal(unsupportedRendererDuration.formatId, "long_landscape");
assert.equal(unsupportedRendererDuration.targetSeconds, 500,
  "format selection preserves an exact request and leaves renderer incompatibility to admission");
const intentDrivenFormat = recommendChannelOutputFormat({
  intent: "quick_takeaway",
  successfulChannelIds: youtubeBenchmarkIdsFromReferences(channelFormatStandard("whiteboard").goldenReferences),
  contentBenchmarkReferences: channelFormatStandard("whiteboard").goldenReferences,
});
assert.equal(intentDrivenFormat.decision.basis, "output_intent");
assert.equal(intentDrivenFormat.formatId, "short_vertical");
assert.equal(intentDrivenFormat.aspectRatio, "9:16");
assert.ok(intentDrivenFormat.decision.outputReferenceChannels.includes("Alan Chikin Chow"));
assert.ok(intentDrivenFormat.decision.contentReferenceChannels.includes("minutephysics"));
assert.equal(
  recommendChannelOutputFormat({ intent: "quick_takeaway", targetSeconds: 300 }).formatId,
  "landscape_3_7_min",
  "an exact requested runtime overrides a general output intent",
);
assert.equal(
  recommendChannelOutputFormat({ formatId: "long_landscape", intent: "quick_takeaway", targetSeconds: 300 }).formatId,
  "long_landscape",
  "an explicit output profile overrides both intent and inferred duration",
);
const intentPreflight = formatPreflight("documentary_collage_short", {
  concept: "A concise, sourced account of an investigation",
  outputFormatIntent: "quick_takeaway",
  contentStandardId: "crime_investigation",
});
assert.equal(intentPreflight.duration.outputFormatId, "short_vertical");
assert.equal(intentPreflight.duration.decisionBasis, "output_intent");
assert.ok(intentPreflight.duration.outputReferenceChannels.includes("Alan Chikin Chow"));
assert.ok(intentPreflight.duration.contentReferenceChannels.includes("Fern"));
assert.match(intentPreflight.duration.decisionRationale, /editorial references, not view-performance guarantees/);
const unselectedDocumentaryOutput = formatPreflight("documentary_collage_short", {
  concept: "A concise, sourced account of an investigation",
  contentStandardId: "crime_investigation",
});
assert.equal(unselectedDocumentaryOutput.duration.outputFormatId, "short_vertical");
assert.equal(unselectedDocumentaryOutput.duration.decisionBasis, "successful_channel_patterns");
assert.ok(unselectedDocumentaryOutput.duration.outputReferenceChannels.includes("Alan Chikin Chow"));
assert.ok(unselectedDocumentaryOutput.duration.contentReferenceChannels.includes("Fern"));
assert.equal(unselectedDocumentaryOutput.duration.withinOutputFormat, true,
  "format selection should honor the collage renderer's declared capability before preflight");
assert.equal(unselectedDocumentaryOutput.duration.outputFormatError, undefined);
const explicitlyUnsupportedDocumentaryOutput = formatPreflight("documentary_collage_short", {
  concept: "A sourced investigation in a deliberate landscape episode",
  contentStandardId: "crime_investigation",
  outputFormatId: "long_landscape",
});
assert.equal(explicitlyUnsupportedDocumentaryOutput.duration.outputFormatId, "long_landscape");
assert.equal(explicitlyUnsupportedDocumentaryOutput.duration.withinOutputFormat, false,
  "an explicit request remains visible when it exceeds the selected renderer capability");
const explicitOutOfRangeDocumentaryDuration = formatPreflight("documentary_collage_short", {
  concept: "A sourced vertical account of an investigation",
  targetDurationSeconds: 300,
});
assert.equal(explicitOutOfRangeDocumentaryDuration.duration.outputFormatId, "long_landscape",
  "a 5-minute crime documentary follows the selected successful-channel output pattern even when the current renderer rejects it");
assert.equal(explicitOutOfRangeDocumentaryDuration.duration.targetSeconds, 300,
  "the format module preserves an explicit duration instead of silently clamping it");
assert.equal(explicitOutOfRangeDocumentaryDuration.duration.withinOutputFormat, false,
  "renderer duration capability is enforced during preflight");
assert.match(explicitOutOfRangeDocumentaryDuration.duration.outputFormatError ?? "", /35–60 seconds/);
const intentDesigned = designPipelineCore({
  family: "documentary_collage_short",
  outputFormatIntent: "quick_takeaway",
  contentStandardId: "crime_investigation",
  generationProfile: "draft",
});
const intentOutputEntry = intentDesigned.pipeline.find((entry) => entry.block === "channel_output_format");
assert.equal(intentOutputEntry?.params?.intent, "quick_takeaway");
assert.equal(intentOutputEntry?.params?.decisionBasis, "output_intent");
const frozenIntentDecision = recommendChannelOutputFormat({
  formatId: intentOutputEntry?.params?.formatId as keyof typeof YOUTUBE_OUTPUT_FORMATS,
  targetSeconds: Number(intentOutputEntry?.params?.targetSeconds),
  intent: intentOutputEntry?.params?.intent as "quick_takeaway",
  decisionBasis: intentOutputEntry?.params?.decisionBasis as "output_intent",
  successfulChannelIds: intentOutputEntry?.params?.successfulChannelIds as ReturnType<typeof youtubeBenchmarkIdsFromReferences>,
  contentBenchmarkReferences: intentOutputEntry?.params?.contentBenchmarkReferences as typeof crimeStandard.goldenReferences,
});
assert.equal(frozenIntentDecision.targetSeconds, intentDesigned.episodeLengthSeconds);
assert.ok(frozenIntentDecision.decision.outputReferenceChannels.includes("Alan Chikin Chow"));
assert.ok(frozenIntentDecision.decision.contentReferenceChannels.includes("Fern"));
assert.match(frozenIntentDecision.decision.rationale, /quick takeaway delivery intent/);
const explicitShortOnMusicFamily = recommendChannelOutputFormat({
  formatId: "short_vertical",
});
assert.equal(explicitShortOnMusicFamily.targetSeconds, YOUTUBE_OUTPUT_FORMATS.short_vertical.defaultSeconds);
assert.equal(explicitShortOnMusicFamily.aspectRatio, "9:16");
assert.equal(YOUTUBE_OUTPUT_FORMATS.short_vertical.lengthSeconds[1], 180, "YouTube Shorts may run to three minutes");
assert.throws(
  () => resolveChannelOutputFormat({ formatId: "short_vertical", targetSeconds: 181 }),
  /target must be 15–180 seconds/,
);
assert.ok(resolveChannelOutputFormat({ formatId: "landscape_3_7_min", targetSeconds: 300 }).benchmarkReferences.some((reference) => reference.name === "History Matters"));
assert.ok(resolveChannelOutputFormat({ formatId: "long_landscape", targetSeconds: 300 }).benchmarkReferences.some((reference) => reference.name === "3Blue1Brown"));
assert.equal(
  designPipelineCore({ family: "shorts", outputFormatId: "long_landscape", targetSeconds: 300, generationProfile: "draft" })
    .pipeline.find((entry) => entry.block === "timeline_assemble")?.params?.aspect,
  "16:9",
  "selected output geometry overrides the legacy Shorts archetype default",
);
assert.equal(
  designPipelineCore({ family: "narrated_stock", outputFormatId: "short_vertical", targetSeconds: 50, generationProfile: "draft" })
    .pipeline.find((entry) => entry.block === "timeline_assemble")?.params?.aspect,
  "9:16",
  "selected output geometry controls the renderer even when content is not a Shorts family",
);

// Every editorial family can be paired with each output contract without the
// format module borrowing its family name or silently changing the request.
for (const family of families) {
  const standard = channelFormatStandard(family);
  for (const [formatId, profile] of Object.entries(YOUTUBE_OUTPUT_FORMATS)) {
    const targetSeconds = profile.defaultSeconds;
    const resolved = resolveChannelOutputFormat({
      formatId: formatId as keyof typeof YOUTUBE_OUTPUT_FORMATS,
      targetSeconds,
      contentBenchmarkReferences: standard.goldenReferences,
    });
    assert.equal(resolved.aspectRatio, profile.aspectRatio, `${family}/${formatId} preserves selected aspect`);
    assert.equal(resolved.targetSeconds, targetSeconds, `${family}/${formatId} preserves selected duration`);
    assert.deepEqual(resolved.contentBenchmarkReferences, standard.goldenReferences);
    assert(resolved.benchmarkReferences.length > 0, `${formatId} has output-shape references`);
  }
}

// The ordinary frozen channel profile captures this standard for each video run.
const firstDesign = designPipelineCore({ family: "shorts", generationProfile: "draft" });
const secondDesign = designPipelineCore({ family: "shorts", generationProfile: "draft" });
const profileFor = (pipeline: typeof firstDesign.pipeline) => buildChannelProfile({
  row: { _id: "channel-1", name: "Test channel", slug: "test", status: "active", template: "A", budget: 0, identity: {} },
  archetype: "shorts",
  pipeline,
});
const firstProfile = parseFrozenChannelProfile(profileFor(firstDesign.pipeline));
const secondProfile = parseFrozenChannelProfile(profileFor(secondDesign.pipeline));
assert.deepEqual(firstProfile?.pipeline[1], secondProfile?.pipeline[1], "channel identity standard is stable across video profiles");
assert.deepEqual(firstProfile?.pipeline[1]?.params?.standard, channelFormatStandard("shorts"));

// Editorial subcategory is independently selectable from the renderer family.
// A crime documentary can use the illustrated-explainer adapter without
// inheriting its default science references or changing its delivery format.
const crimeStandard = channelFormatStandard("documentary_collage_short");
assert.equal(
  channelPipelinePreviewInputFromDesign({
    programBrief: { family: "illustrated_explainer" },
    contentStandardId: "crime_investigation",
    outputFormatIntent: "quick_takeaway",
  }).contentStandardId,
  "crime_investigation",
  "the creator preview handoff carries the selected editorial standard into pipeline compilation",
);
assert.equal(
  channelPipelinePreviewInputFromDesign({
    programBrief: { family: "documentary_collage_short" },
    contentStandardId: "crime_investigation",
    outputFormatIntent: "quick_takeaway",
  }).outputFormatIntent,
  "quick_takeaway",
  "the preview request binds format intent alongside the independent content standard",
);
const crimeAsIllustratedLandscape = designPipelineCore({
  family: "illustrated_explainer",
  contentStandardId: "crime_investigation",
  outputFormatId: "long_landscape",
  targetSeconds: 300,
  generationProfile: "draft",
});
const crimeFormatEntry = crimeAsIllustratedLandscape.pipeline.find((entry) => entry.block === "channel_output_format");
const crimeIdentityEntry = crimeAsIllustratedLandscape.pipeline.find((entry) => entry.block === "channel_format_identity");
assert.deepEqual(crimeFormatEntry?.params?.contentBenchmarkReferences, crimeStandard.goldenReferences);
assert.equal((crimeIdentityEntry?.params?.standard as typeof crimeStandard).taxonomy.subcategoryId, "crime_investigation");
const frozenCrimeOutputFormat = resolveChannelOutputFormat({
  formatId: "long_landscape",
  targetSeconds: 300,
  contentBenchmarkReferences: crimeStandard.goldenReferences,
});
const crimeCriterion = channelFormatReferenceCriterion("illustrated_explainer", {
  standard: crimeStandard,
  outputFormat: frozenCrimeOutputFormat,
});
assert.match(crimeCriterion.criterion, /Crime & investigation/);
assert.match(crimeCriterion.criterion, /Fern/);
assert.match(crimeCriterion.criterion, /3Blue1Brown/);
const selectedCrimeReferences = crimeCriterion.criterion.split("Content references: ")[1] ?? "";
assert.match(selectedCrimeReferences, /Fern/);
assert.doesNotMatch(selectedCrimeReferences, /Kurzgesagt/);
const frozenReferenceOnly = {
  name: "Frozen Subcategory Benchmark",
  url: "https://www.youtube.com/@frozen-subcategory-benchmark",
  benchmarkTraits: ["test reference captured at channel creation"],
};
const frozenReferenceOutput = resolveChannelOutputFormat({
  formatId: "long_landscape",
  targetSeconds: 300,
  contentBenchmarkReferences: [frozenReferenceOnly],
});
const frozenReferenceCriterion = channelFormatReferenceCriterion("illustrated_explainer", {
  standard: crimeStandard,
  outputFormat: frozenReferenceOutput,
});
assert.match(frozenReferenceCriterion.criterion, /Frozen Subcategory Benchmark/);
assert.doesNotMatch(frozenReferenceCriterion.criterion, /Fern/);
const crimeAsIllustratedPortrait = resolveChannelOutputFormat({
  formatId: "short_vertical",
  targetSeconds: 50,
  contentBenchmarkReferences: crimeStandard.goldenReferences,
});
assert.deepEqual(crimeAsIllustratedPortrait.contentBenchmarkReferences, frozenCrimeOutputFormat.contentBenchmarkReferences);
assert.deepEqual(
  channelOutputFormatAdmissionFindings({
    family: "illustrated_explainer",
    outputFormat: crimeAsIllustratedPortrait,
    pipeline: crimeAsIllustratedLandscape.pipeline,
  }),
  ["scene_compiler currently admits only 16:9; choose a landscape output profile for this renderer"],
  "unsupported renderer/format pairs are rejected before execution without rewriting the selected profile",
);
assert.throws(
  () => designPipelineCore({
    family: "children_learning",
    outputFormatId: "short_vertical",
    targetSeconds: 50,
    generationProfile: "draft",
  }),
  /scene_compiler currently admits only 16:9/,
  "the child route no longer silently rewrites the independent output format",
);

const contractSource = readFileSync("src/engine/moduleContracts.ts", "utf8");
assert.match(contractSource, /const CREW_GROUNDING_CONSUMES[\s\S]*?"channelFormatIdentity"/);
assert.match(contractSource, /qa_visual: contract\([\s\S]*?"channelFormatIdentity"/);
const qaSource = readFileSync("src/trigger/blocks/narratedBlocks.ts", "utf8");
assert.match(qaSource, /channelFormatQualityFindings\(\{/);
assert.match(qaSource, /channelFormatReferenceCriterion\(/);
assert.match(qaSource, /referenceCriteria: reviewReferenceCriteria/);
const visualReviewSource = readFileSync("src/lib/visualReview.ts", "utf8");
assert.match(visualReviewSource, /compare the supplied output frames against those written broad traits and the frozen channel standard/);

// Runtime identity inherits the frozen channel profile rather than reverting to generic defaults.
const runtimeProfile = {
  id: "channel-1", name: "Example Science", slug: "example-science", status: "active",
  archetype: "illustrated_explainer", identity: {
    voiceId: "voice-main", styleGrammar: "calm, curious, concise",
  },
  styleDNA: {
    recurringSubject: "small copper observatory robot", setting: "deep blue observatory",
    palette: ["#17324D", "#F4A261"], composition: "robot on right third",
    colorGrade: "deep blue with warm copper highlights", motifs: ["star map", "brass telescope"],
    variationAxes: ["planet", "time of day"], motionDiscipline: "slow locked-camera moves",
  },
  pipeline: [],
};
const identityContext = {
  params: { family: "illustrated_explainer" },
  store: {
    channelProfile: runtimeProfile,
    channelOutputFormat: resolveChannelOutputFormat({ formatId: "long_landscape", targetSeconds: 300 }),
  },
  channelId: "channel-1", runId: "run-1", log: () => undefined,
} as unknown as StageContext;
void channelFormatIdentity.run(identityContext)
  .then(async (runtimeIdentityPatch) => {
    const loreBenchmarks = channelFormatStandard("loreshort").goldenReferences;
    const automaticFormatPatch = await channelOutputFormat.run({
      params: {
        contentBenchmarkReferences: loreBenchmarks,
      },
      store: {},
      channelId: "channel-1", runId: "format-run-1", log: () => undefined,
    } as unknown as StageContext);
    const automaticOutputFormat = (automaticFormatPatch as { channelOutputFormat: ReturnType<typeof recommendChannelOutputFormat> }).channelOutputFormat;
    assert.equal(automaticOutputFormat.formatId, "landscape_3_7_min");
    assert.equal(automaticOutputFormat.targetSeconds, 180);
    assert.deepEqual(automaticOutputFormat.decision.successfulChannelIds, youtubeBenchmarkIdsFromReferences(loreBenchmarks));
    assert.ok(automaticOutputFormat.decision.successfulChannelNames.includes("History Dose"));
    assert.ok(automaticOutputFormat.decision.successfulChannelNames.includes("History Matters"));
    assert.deepEqual(
      automaticOutputFormat.decision.selectionEvidenceChannelIds,
      ["historyDose", "historyMatters"],
      "the independent module records the exact successful-channel votes for a category-specific default",
    );
    const replayedFormatPatch = await channelOutputFormat.run({
      params: {
        formatId: automaticOutputFormat.formatId,
        targetSeconds: automaticOutputFormat.targetSeconds,
        decisionBasis: automaticOutputFormat.decision.basis,
        successfulChannelIds: automaticOutputFormat.decision.successfulChannelIds,
        selectionEvidenceChannelIds: automaticOutputFormat.decision.selectionEvidenceChannelIds,
        contentBenchmarkReferences: loreBenchmarks,
      },
      store: {},
      channelId: "channel-1", runId: "format-run-replay", log: () => undefined,
    } as unknown as StageContext);
    const replayedOutputFormat = (replayedFormatPatch as { channelOutputFormat: ReturnType<typeof recommendChannelOutputFormat> }).channelOutputFormat;
    assert.deepEqual(replayedOutputFormat.decision.selectionEvidenceChannelIds, automaticOutputFormat.decision.selectionEvidenceChannelIds);
    assert.match(replayedOutputFormat.decision.rationale, /History Dose, History Matters/,
      "module replay retains the reasons for the format choice rather than saying no channel references were used");
    const registryFallbackPatch = await channelOutputFormat.run({
      params: {},
      store: {},
      channelId: "channel-1", runId: "format-run-global", log: () => undefined,
    } as unknown as StageContext);
    const registryFallback = (registryFallbackPatch as { channelOutputFormat: ReturnType<typeof recommendChannelOutputFormat> }).channelOutputFormat;
    assert.equal(registryFallback.decision.basis, "successful_channel_patterns");
    assert.ok(registryFallback.decision.successfulChannelNames.includes("Veritasium"));
    assert.ok(registryFallback.decision.successfulChannelNames.includes("History Matters"));
    assert.ok(registryFallback.decision.selectionEvidenceChannelIds.length > 0);
    await assert.rejects(channelOutputFormat.run({
      params: { successfulChannelIds: ["not-a-channel"] },
      store: {},
      channelId: "channel-1", runId: "format-run-invalid", log: () => undefined,
    } as unknown as StageContext), /successful YouTube channel references must use known benchmark ids/);
    await assert.rejects(channelOutputFormat.run({
      params: { selectionEvidenceChannelIds: ["not-a-channel"] },
      store: {},
      channelId: "channel-1", runId: "format-run-invalid-evidence", log: () => undefined,
    } as unknown as StageContext), /YouTube format evidence must use known benchmark ids/);

    const runtimeIdentity = (runtimeIdentityPatch as { channelFormatIdentity: Record<string, unknown> }).channelFormatIdentity;
    assert.equal(runtimeIdentity.channelName, "Example Science");
    assert.match(String(runtimeIdentity.visualIdentity), /small copper observatory robot/);
    assert.match(String(runtimeIdentity.visualIdentity), /deep blue observatory/);
    assert.match(String(runtimeIdentity.narratorIdentity), /voice-main/);
    const sameProfileNextVideoPatch = await channelFormatIdentity.run(identityContext);
    assert.deepEqual(
      (sameProfileNextVideoPatch as { channelFormatIdentity: Record<string, unknown> }).channelFormatIdentity,
      runtimeIdentity,
      "the same frozen channel profile gives every video the same identity contract",
    );
    const revisedProfileContext = {
      ...identityContext,
      store: {
        ...identityContext.store,
        channelProfile: {
          ...runtimeProfile,
          styleDNA: { ...runtimeProfile.styleDNA, palette: ["#111111", "#EEEEEE"] },
        },
      },
    } as unknown as StageContext;
    const revisedIdentityPatch = await channelFormatIdentity.run(revisedProfileContext);
    assert.notEqual(
      (revisedIdentityPatch as { channelFormatIdentity: Record<string, unknown> }).channelFormatIdentity.visualIdentity,
      runtimeIdentity.visualIdentity,
      "an approved profile revision updates the contract used by later videos",
    );
    const outputPatch = await channelOutputFormat.run({
      ...identityContext,
      params: {
        formatId: "long_landscape",
        targetSeconds: 300,
        contentBenchmarkReferences: channelFormatStandard("illustrated_explainer").goldenReferences,
      },
    } as unknown as StageContext);
    const resolvedOutput = (outputPatch as { channelOutputFormat: Record<string, unknown> }).channelOutputFormat;
    assert.deepEqual(
      resolvedOutput.contentBenchmarkReferences,
      channelFormatStandard("illustrated_explainer").goldenReferences,
      "the executable pipeline module retains the channel-selected successful-channel references",
    );
    assert.match(channelOutputFormatPromptGuidance(resolvedOutput) ?? "", /Kurzgesagt/);
    const crimeIdentityPatch = await channelFormatIdentity.run({
      ...identityContext,
      params: { family: "illustrated_explainer", contentStandardId: "crime_investigation" },
      store: {
        ...identityContext.store,
        channelOutputFormat: resolveChannelOutputFormat({
          formatId: "long_landscape",
          targetSeconds: 300,
          contentBenchmarkReferences: channelFormatStandard("documentary_collage_short").goldenReferences,
        }),
      },
    } as unknown as StageContext);
    const crimeIdentity = (crimeIdentityPatch as { channelFormatIdentity: Record<string, unknown> }).channelFormatIdentity;
    assert.equal(crimeIdentity.contentStandardId, "crime_investigation");
    assert.equal(
      (crimeIdentity.standard as typeof crimeStandard).taxonomy.subcategoryId,
      "crime_investigation",
      "runtime identity freezes the selected editorial standard, not the renderer-family default",
    );
  })
  .then(() => console.log("✓ channel standards select pipeline modules, compare sampled frames to named format benchmarks, and preserve frozen identity into QA across videos"))
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });

const golden = GOLDEN_MODULES.find((module) => module.key === "youtube-channel-format-standards");
assert(golden, "Golden includes the canonical channel-format module");
const outputGolden = GOLDEN_MODULES.find((module) => module.key === "youtube-output-format");
assert(outputGolden, "Golden exposes output shape and duration as a separate module");
assert.match(outputGolden.engine, /channel_output_format/);
assert.ok(outputGolden.referenceChannels?.some(({ name }) => name === "3Blue1Brown"));
assert.ok(outputGolden.referenceChannels?.some(({ name }) => name === "History Matters"));
assert.ok(outputGolden.referenceChannels?.some(({ name }) => name === "Lofi Girl"));
assert.ok(outputGolden.referenceChannels?.some(({ name }) => name === "Alan Chikin Chow"));
assert.equal(golden.referenceChannels?.length, new Set(
  Object.values(YOUTUBE_CHANNEL_FORMAT_STANDARDS).flatMap((standard) => standard.goldenReferences.map((reference) => reference.url)),
).size);
