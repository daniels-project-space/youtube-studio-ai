import type { FamilyKey } from "./families";
import { YOUTUBE_OUTPUT_FORMATS, type YoutubeOutputFormatContract } from "./channelOutputFormat";
import type { YoutubeOutputFormatId } from "./youtubeChannelBenchmarks";
import type { PipelineEntry } from "./types";

/**
 * Small capability declaration consumed by the independent format module.
 * It describes renderer support only; it does not set content duration/style.
 */
export function channelOutputFormatCapabilitiesForFamily(family: FamilyKey): readonly YoutubeOutputFormatId[] {
  const duration = channelOutputFormatDurationRangeForFamily(family);
  const rendererProfiles: readonly YoutubeOutputFormatId[] = family === "documentary_collage_short"
    ? ["short_vertical"]
    : ["short_vertical", "long_landscape", "landscape_3_7_min", "music_loop_landscape"];
  const landscapeOnly = family === "illustrated_explainer" || family === "music_loop";
  return rendererProfiles.filter((id) => {
    if (landscapeOnly && YOUTUBE_OUTPUT_FORMATS[id].aspectRatio !== "16:9") return false;
    if (!duration) return true;
    const [minimumSeconds, maximumSeconds] = YOUTUBE_OUTPUT_FORMATS[id].lengthSeconds;
    return minimumSeconds <= duration.maximumSeconds && maximumSeconds >= duration.minimumSeconds;
  });
}

/** Duration bounds are passed as renderer capabilities; format selection remains centralized. */
export function channelOutputFormatDurationRangeForFamily(family: FamilyKey): Readonly<{
  minimumSeconds: number;
  maximumSeconds: number;
}> | undefined {
  // This is a real native-renderer limit, not the channel's preferred runtime.
  // Other families remain free to pair their modules with any supported format.
  if (family === "documentary_collage_short") {
    return Object.freeze({ minimumSeconds: 35, maximumSeconds: 60 });
  }
  return undefined;
}

/**
 * Renderer capability check kept separate from format selection. The format
 * contract stays authoritative; this adapter preflight reports unsupported
 * combinations before a generated pipeline can be queued.
 */
export function channelOutputFormatAdmissionFindings(input: {
  family: FamilyKey;
  outputFormat: YoutubeOutputFormatContract;
  pipeline: readonly PipelineEntry[];
}): string[] {
  const findings: string[] = [];
  const duration = channelOutputFormatDurationRangeForFamily(input.family);
  const blocks = new Set(input.pipeline.map(({ block }) => block));
  const isPortrait = input.outputFormat.aspectRatio === "9:16";

  if (duration && (input.outputFormat.targetSeconds < duration.minimumSeconds || input.outputFormat.targetSeconds > duration.maximumSeconds)) {
    findings.push(`the selected renderer accepts ${duration.minimumSeconds}–${duration.maximumSeconds} seconds; choose a duration inside that range`);
  }

  if (blocks.has("scene_compiler") && isPortrait) {
    findings.push("scene_compiler currently admits only 16:9; choose a landscape output profile for this renderer");
  }
  if (blocks.has("keyframes") && isPortrait) {
    findings.push("the registered lofi keyframes renderer currently admits only 16:9; choose a landscape output profile");
  }
  if (input.family === "documentary_collage_short" && !isPortrait) {
    findings.push("documentary collage currently renders its native source-backed master in 9:16; choose Short vertical output");
  }

  const quizShort = input.pipeline.find((entry) => entry.block === "quiz_year" && entry.params?.presentation === "portrait_supervised");
  if (quizShort && (!isPortrait || input.outputFormat.targetSeconds < 35 || input.outputFormat.targetSeconds > 60)) {
    findings.push("the supervised QuizYear portrait renderer requires Short vertical output from 35 to 60 seconds");
  }

  return findings;
}
