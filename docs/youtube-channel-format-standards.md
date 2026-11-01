# YouTube channel format standards

`src/engine/channelFormatStandards.ts` is the canonical catalog. Automatic
channel creation resolves a selected family to its format standard, every
pipeline begins with `channel_format_identity`, and the same catalog provides
the deterministic QA expectations and the Golden reference view. Golden
reference channels are provisional editorial examples, not endorsements or
instructions to copy their work. Ask the channel owner to approve or replace
them before treating them as a final brief.

The catalog covers: narrated stock, cinematic story, music loop, sleep and
meditation, general Shorts, documentary collage Shorts, whiteboard explainer,
motion comic, lore micro-documentary, quiz, illustrated explainer, and
supervised children’s learning. Each entry defines the audience outcome,
duration and canvas, pacing, captions and overlays, recurring identity, music,
unacceptable content, and reference channels.

## YouTube policy and delivery sources

- [Shorts eligibility and three-minute limit](https://support.google.com/youtube/answer/15424877): square or vertical videos up to three minutes can be categorized as Shorts.
- [Video resolution and aspect ratios](https://support.google.com/youtube/answer/6375112): 16:9 is the standard desktop aspect ratio; the player adapts to other canvases.
- [Review automatic captions](https://support.google.com/youtube/answer/6373554): YouTube recommends reviewing and correcting automatic captions.
- [Community Guidelines](https://support.google.com/youtube/answer/9288567): apply to all uploaded content, including AI-generated or altered media.
- [Disclose realistic altered or synthetic content](https://support.google.com/youtube/answer/14328491): disclosure is required for specified realistic synthetic depictions and music when it is the main focus.

Duration ranges, pacing, caption placement, music direction, identity rules, and
reference examples in the catalog are editorial defaults. Change them through
an explicit channel-profile revision after owner review.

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
