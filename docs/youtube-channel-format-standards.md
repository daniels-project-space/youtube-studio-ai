# YouTube channel format standards

`src/engine/channelFormatStandards.ts` is the canonical content-category
catalog. `src/engine/channelOutputFormat.ts` is the separate output-shape and
duration module. Both read named records from
`src/engine/youtubeChannelBenchmarks.ts`, which keeps one canonical identity per
successful reference channel and stores content and output traits in separate
facets. A channel can inform both modules without mixing its category guidance
with its aspect-ratio or duration guidance. Automatic pipelines put
`channel_output_format` first, then
freeze the selected contract alongside channel identity with
`channel_format_identity`. Content-category standards never select aspect
ratio or duration. Golden reference channels are editorial examples, not
endorsements or instructions to copy their work.

The content catalog covers: narrated stock, cinematic story, music loop, sleep
and meditation, hook-led story, documentary collage, whiteboard explainer,
motion comic, lore micro-documentary, quiz, illustrated explainer, and
supervised children’s learning. Each entry defines audience outcome, pacing,
captions and overlays, recurring identity, music, unacceptable content, and
successful-channel references. Aspect ratio and duration are chosen separately
from the output-format catalog.

Content subcategory is also an explicit selection (`contentStandardId`) and is
independent from the execution family. Existing callers that omit it keep the
family's established standard. For example, a crime-investigation standard can
use an illustrated or cinematic renderer and retain Fern/National Geographic
content references; changing to landscape or vertical output does not replace
those references. The creator preview, pipeline handoff, frozen identity, crew
guidance, and visual QA all carry the same selected subcategory.

## Independent output-format module

`channel_output_format` owns aspect ratio and target duration for the pipeline.
The available profiles are vertical Short (15–180 seconds), landscape
long-form (1–60 minutes), landscape 3–7 minutes, and a landscape music loop
(1–8 hours). The format module selects a profile in this order: an explicit
output profile; an exact requested duration (which is preserved); a delivery
intent when no exact duration was supplied; a unique primary output pattern
from the selected successful-channel IDs; a registry-wide cohort of curated
successful-channel patterns if the selected cohort has no unique pattern among
the compatible profiles; a
renderer-compatible profile; then the service default. With an exact duration,
selected successful-channel patterns choose among profiles that can contain
it. If no pattern clearly wins, a deterministic duration fallback is used.
Renderer limits are checked afterward and never rewrite an explicit request.
Supported intents are `quick_takeaway`, `complete_story`, `full_episode`, and
`listening_session`. A tie among channel patterns falls through instead of
making an arbitrary choice. An explicit request always stays explicit and is
reported as unsupported when the chosen renderer cannot run it. The
compatibility and recommendation logic lives inside the format module;
downstream content modules never own duration or aspect ratio. Creator
preflight, preview fingerprints, and final compilation use the same decision
function. The compiler applies that one contract to script,
planning, renderer geometry, assembly, and final length checks. If a renderer
cannot honor the selected combination, it must fail preflight instead of
silently changing the output shape or duration.

The pipeline creator passes two separate inputs to this module: stable IDs for
the selected successful-channel examples, used only for output-shape
recommendation, and content references, used only for category guidance and
QA. If the selected channel cohort has no unique primary output pattern among
the renderer-compatible profiles, the format module consults the registry-wide
set of channels with curated primary output patterns. The frozen output
contract keeps the relevant channel-reference cohort separate from
`selectionEvidenceChannelIds`, the exact primary patterns that voted for the
selected format. This survives the later pipeline-module replay, so its
rationale does not lose or invent the channels behind the choice. Explicit
format or intent choices have no channel-vote evidence. The category content
references stay unchanged. Content references alone still
do not choose delivery shape. This keeps the format module reusable
without making it infer aspect ratio from a content-standard object. For
example, Shorts
references include Alan Chikin Chow and The Infographics Show; long-form
references include Veritasium, Vox, 3Blue1Brown, Kurzgesagt, National
Geographic, Mark Rober, and MrBeast; lore references include History Dose and
History Matters, which point to the 3–7-minute landscape profile; music-loop
references include Lofi Girl. Secondary examples can still inform the shape
without outweighing a channel's marked primary format. Crime references such as
Fern remain in the content facet and are not accidentally treated as general
format examples. If no selected channel IDs are provided, content references
alone do not change the format decision. The format decision records the
selected profile, its rationale, the channel patterns that actually informed
an automatic choice, and stable benchmark IDs plus examples attached to each
facet.
Prompts and visual QA use each reference set for its relevant purpose and
prohibit copying specific expression. These examples are editorial patterns,
not evidence of guaranteed view counts or a promise of platform performance.

## YouTube policy and delivery sources

- [Shorts eligibility and three-minute limit](https://support.google.com/youtube/answer/15424877): square or vertical videos up to three minutes can be categorized as Shorts.
- [Video resolution and aspect ratios](https://support.google.com/youtube/answer/6375112): 16:9 is the standard desktop aspect ratio; the player adapts to other canvases.
- [Review automatic captions](https://support.google.com/youtube/answer/6373554): YouTube recommends reviewing and correcting automatic captions.
- [Community Guidelines](https://support.google.com/youtube/answer/9288567): apply to all uploaded content, including AI-generated or altered media.
- [Disclose realistic altered or synthetic content](https://support.google.com/youtube/answer/14328491): disclosure is required for specified realistic synthetic depictions and music when it is the main focus.

Pacing, caption placement, music direction, identity rules, and content
reference examples are editorial defaults. Change those through an explicit
channel-profile revision after owner review. Output duration and aspect ratio
are pipeline-level selections; changing them does not rewrite the content
category.

## How the golden references are used

Each format has named reference channels and a short list of broad benchmark
traits. The pipeline creator freezes those traits into the channel identity
contract and passes them to the final visual review. The reviewer compares every
sampled broad-review batch to the written traits and the frozen channel identity,
then records evidence frame IDs and a pass, fail, or not-observable result.
Those receipts are part of the existing visual QA gate.

The reference videos are not downloaded or supplied to the reviewer, so this is
a trait-based editorial comparison, not a pixel-level comparison or a claim that
the reviewer watched those external videos. The frozen channel profile is reused
on every episode; final QA checks sampled scenes against that identity so
unexplained visual drift within a video can fail review. Audio identity remains
checked by the existing audio path, not by visual review.
