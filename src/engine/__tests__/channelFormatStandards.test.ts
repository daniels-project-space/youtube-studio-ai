import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { designPipelineCore } from "@/engine/designerCore";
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
import { registerAllBlocks } from "@/engine/blocks";
import type { StageContext } from "@/engine/types";

const families = Object.keys(YOUTUBE_CHANNEL_FORMAT_STANDARDS) as (keyof typeof YOUTUBE_CHANNEL_FORMAT_STANDARDS)[];
registerAllBlocks();

assert.equal(families.length, 12, "every selectable family has a channel-format standard");
for (const family of families) {
  const standard = channelFormatStandard(family);
  assert(standard.audienceOutcome.length > 0);
  assert(standard.lengthSeconds[0] > 0 && standard.lengthSeconds[1] >= standard.lengthSeconds[0]);
  assert(standard.goldenReferences.length > 0);
  assert(standard.goldenReferences.every((reference) => reference.benchmarkTraits.length > 0));
  assert(standard.unacceptable.length > 0);

  const designed = designPipelineCore({ family, generationProfile: "draft" });
  assert.equal(designed.pipeline[0]?.block, channelFormatIdentity.id, `${family} auto pipeline starts with identity contract`);
  assert.equal(designed.pipeline[0]?.params?.family, family);
  assert.deepEqual(designed.pipeline[0]?.params?.standard, standard, `${family} selection carries canonical standard`);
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
  });
  assert.deepEqual(identity.recurringCharacterIds, ["host-main", "helper-01"]);
  assert.equal(identity.visualIdentity, standard.recurringCharacters);
  assert.match(String(identity.consistencyRule), /every scene and every episode/);
  assert.deepEqual(identity.standard, standard);
  assert.deepEqual(identity.references, standard.goldenReferences);
  assert.match(channelFormatPromptGuidance(identity) ?? "", new RegExp(family));
  const criterion = channelFormatReferenceCriterion(family, identity);
  assert.match(criterion.criterion, /Compare every sampled broad-review batch/);
  assert.match(criterion.criterion, /frozen channel visual identity/);
  assert.match(criterion.criterion, /Do not imitate specific creative expression/);
  assert(standard.goldenReferences.every(({ url, benchmarkTraits }) =>
    criterion.criterion.includes(url) && benchmarkTraits.every((trait) => criterion.criterion.includes(trait)),
  ));

  assert.deepEqual(channelFormatQualityFindings({
    family,
    durationSeconds: standard.lengthSeconds[0],
    aspectRatio: standard.aspectRatio,
    captionReviewed: true,
    musicDescription: standard.music,
  }), [], `${family} QA reads the canonical format standard`);
  assert(channelFormatQualityFindings({
    family,
    durationSeconds: standard.lengthSeconds[1] + 1,
    aspectRatio: "4:3",
    captionReviewed: false,
    musicDescription: "",
  }).length >= 4);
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
assert.deepEqual(firstProfile?.pipeline[0], secondProfile?.pipeline[0], "channel identity standard is stable across video profiles");
assert.deepEqual(firstProfile?.pipeline[0]?.params?.standard, channelFormatStandard("shorts"));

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
  store: { channelProfile: runtimeProfile },
  channelId: "channel-1", runId: "run-1", log: () => undefined,
} as unknown as StageContext;
void channelFormatIdentity.run(identityContext)
  .then(async (runtimeIdentityPatch) => {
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
  })
  .then(() => console.log("✓ channel standards select pipeline modules, compare sampled frames to named format benchmarks, and preserve frozen identity into QA across videos"))
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });

const golden = GOLDEN_MODULES.find((module) => module.key === "youtube-channel-format-standards");
assert(golden, "Golden includes the canonical channel-format module");
assert.equal(golden.referenceChannels?.length, new Set(
  Object.values(YOUTUBE_CHANNEL_FORMAT_STANDARDS).flatMap((standard) => standard.goldenReferences.map((reference) => reference.url)),
).size);
