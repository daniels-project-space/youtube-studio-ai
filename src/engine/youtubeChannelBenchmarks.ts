/**
 * Curated, reusable channel benchmarks shared by content standards and the
 * independent output-format module. These examples guide broad structure,
 * pacing and legibility; they are not performance guarantees or material to
 * imitate.
 */
export type YoutubeOutputFormatId =
  | "short_vertical"
  | "long_landscape"
  | "landscape_3_7_min"
  | "music_loop_landscape";

export interface YoutubeChannelBenchmarkReference {
  /** Stable link back to the shared benchmark registry; names remain display-only. */
  readonly benchmarkId?: YoutubeChannelBenchmarkId;
  readonly name: string;
  readonly url: string;
  readonly benchmarkTraits: readonly string[];
  readonly appliesWhen?: string;
}

export interface YoutubeOutputBenchmarkReference {
  /** Stable identity in the shared channel benchmark registry. */
  readonly benchmarkId: YoutubeChannelBenchmarkId;
  readonly name: string;
  readonly url: string;
  /** What this channel can inform for this output profile; not exact equivalence. */
  readonly formatUse: string;
  readonly benchmarkTraits: readonly string[];
  /** This is the channel's best-supported default profile, not an exclusivity rule. */
  readonly primaryForChannel?: boolean;
}

export interface YoutubeChannelBenchmarkRecord {
  readonly name: string;
  readonly url: string;
  readonly content?: {
    readonly benchmarkTraits: readonly string[];
    readonly appliesWhen?: string;
  };
  readonly output?: Partial<Record<YoutubeOutputFormatId, {
    readonly formatUse: string;
    readonly benchmarkTraits: readonly string[];
      readonly primaryForChannel?: boolean;
  }>>;
}

/**
 * One source of truth for curated channel examples. Content-specific references
 * remain scoped to their category; output references can cross categories when
 * they demonstrate a useful delivery trait for that format.
 */
function deepFreeze<T>(value: T): T {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value as Record<string, unknown>)) deepFreeze(child);
  }
  return value;
}

export const YOUTUBE_CHANNEL_BENCHMARKS = deepFreeze({
  alanChikinChow: {
    name: "Alan Chikin Chow", url: "https://www.youtube.com/@alanchikinchow",
    content: { benchmarkTraits: ["fast premise setup", "clear character action", "payoff before the close"] },
    output: {
      short_vertical: {
        primaryForChannel: true,
        formatUse: "high-performing vertical Shorts pacing; mobile framing and immediate narrative setup",
        benchmarkTraits: ["make the premise understandable in the opening beat", "keep the main action legible on a phone", "deliver a clear payoff before the close"],
      },
    },
  },
  veritasium: {
    name: "Veritasium", url: "https://www.youtube.com/@veritasium",
    content: { benchmarkTraits: ["question-led progression", "visible demonstrations where useful", "a result explained in context"] },
    output: {
      long_landscape: {
        primaryForChannel: true,
        formatUse: "landscape curiosity-led explanation",
        benchmarkTraits: ["open with a concrete question", "show evidence as the explanation develops", "pay off the opening question"],
      },
    },
  },
  tedEd: {
    name: "TED-Ed", url: "https://www.youtube.com/@TEDEd",
    content: { benchmarkTraits: ["one focused question or idea", "compact animated explanation", "clear payoff"] },
    output: {
      short_vertical: {
        formatUse: "short educational storytelling and visual clarity",
        benchmarkTraits: ["open on one learnable question", "keep each beat tied to the same idea", "end with a concise payoff"],
      },
      landscape_3_7_min: {
        primaryForChannel: true,
        formatUse: "compact animated lesson with one complete learning arc",
        benchmarkTraits: ["introduce one clear question", "make each visual advance the explanation", "end with a memorable takeaway"],
      },
      long_landscape: {
        formatUse: "landscape educational storytelling",
        benchmarkTraits: ["one clear learning arc", "visuals clarify each step", "finish with a memorable takeaway"],
      },
    },
  },
  vox: {
    name: "Vox", url: "https://www.youtube.com/@Vox",
    content: { benchmarkTraits: ["evidence-led explainer structure", "context before conclusion", "restrained labels tied to the claim"] },
    output: {
      long_landscape: {
        primaryForChannel: true,
        formatUse: "concise landscape visual explanation",
        benchmarkTraits: ["keep labels tied to the spoken point", "establish context before the conclusion", "use a clear visual through-line"],
      },
      landscape_3_7_min: {
        formatUse: "focused short landscape story and explanation",
        benchmarkTraits: ["establish the question quickly", "tie supporting visuals to the evidence", "close with a clear answer or consequence"],
      },
    },
  },
  threeBlueOneBrown: {
    name: "3Blue1Brown", url: "https://www.youtube.com/@3blue1brown",
    content: { benchmarkTraits: ["one precise mathematical idea per episode", "visual reasoning develops with the explanation", "clear diagrams whose motion carries meaning"] },
    output: {
      long_landscape: {
        primaryForChannel: true,
        formatUse: "landscape visual explanation",
        benchmarkTraits: ["one clear explanatory arc", "diagrams reveal the idea in steps", "maintain readable visual focus"],
      },
    },
  },
  kurzgesagt: {
    name: "Kurzgesagt", url: "https://www.youtube.com/@kurzgesagt",
    content: { benchmarkTraits: ["one clear explanatory arc", "readable diagrams and visual metaphors", "consistent illustration language"] },
    output: {
      long_landscape: {
        primaryForChannel: true,
        formatUse: "landscape illustrated storytelling",
        benchmarkTraits: ["consistent visual language", "clear progression between beats", "use memorable visual metaphors"],
      },
    },
  },
  historyMatters: {
    name: "History Matters", url: "https://www.youtube.com/@HistoryMatters",
    content: { benchmarkTraits: ["explain historical context in plain language", "distinguish the central event from its wider consequences", "keep evidence and uncertainty legible"] },
    output: {
      landscape_3_7_min: {
        primaryForChannel: true,
        formatUse: "compact narrated history story",
        benchmarkTraits: ["center one specific question", "move quickly from setup to consequence", "keep supporting visuals easy to parse"],
      },
    },
  },
  historyDose: {
    name: "History Dose", url: "https://www.youtube.com/@HistoryDose",
    content: { benchmarkTraits: ["compact historical arc", "clear temporal and place context", "scene changes that follow the story"] },
    output: {
      landscape_3_7_min: {
        primaryForChannel: true,
        formatUse: "focused historical storytelling",
        benchmarkTraits: ["orient viewers in time and place", "connect each beat to the central event", "end on the event's consequence"],
      },
    },
  },
  lofiGirl: {
    name: "Lofi Girl", url: "https://www.youtube.com/@LofiGirl",
    content: { benchmarkTraits: ["recognizable recurring scene", "subtle ambient motion", "uninterrupted listening-first pacing"] },
    output: {
      music_loop_landscape: {
        primaryForChannel: true,
        formatUse: "long-form music listening session",
        benchmarkTraits: ["keep the visual loop calm and stable", "make the listening purpose immediately clear", "preserve consistent channel identity"],
      },
    },
  },
  honestGuys: {
    name: "The Honest Guys", url: "https://www.youtube.com/@TheHonestGuys",
    content: { benchmarkTraits: ["gentle narration", "spacious pauses", "low-stimulation transitions"] },
  },
  minutePhysics: {
    name: "minutephysics", url: "https://www.youtube.com/@minutephysics",
    content: { benchmarkTraits: ["simple diagrams", "one concept per visual beat", "short, legible labels"] },
    output: {
      long_landscape: {
        primaryForChannel: true,
        formatUse: "landscape explanation built around compact visual reasoning",
        benchmarkTraits: ["keep one concept in focus", "use diagrams to reveal the reasoning", "keep labels short and readable"],
      },
    },
  },
  crashCourse: {
    name: "CrashCourse", url: "https://www.youtube.com/@crashcourse",
    content: { benchmarkTraits: ["organized lesson sections", "consistent teaching voice and graphics", "brief recaps that reinforce learning"] },
  },
  sesameStreet: {
    name: "Sesame Street", url: "https://www.youtube.com/@SesameStreet",
    content: { benchmarkTraits: ["warm character-led teaching", "repetition that supports learning", "safe participation cues"] },
  },
  natGeo: {
    name: "National Geographic", url: "https://www.youtube.com/@NatGeo",
    content: { benchmarkTraits: ["observational real-world storytelling", "clear place and human context", "restrained treatment of serious subjects"] },
    output: {
      long_landscape: {
        primaryForChannel: true,
        formatUse: "landscape factual and observational storytelling",
        benchmarkTraits: ["establish real-world context", "let evidence and people lead", "keep serious material restrained"],
      },
    },
  },
  infographicsShow: {
    name: "The Infographics Show", url: "https://www.youtube.com/@TheInfographicsShow",
    content: { benchmarkTraits: ["one legible central idea", "simplified visual sequence", "clear progression from setup to payoff"] },
    output: {
      short_vertical: {
        primaryForChannel: true,
        formatUse: "short visual explanation with a fast setup and readable mobile framing",
        benchmarkTraits: ["state one central question quickly", "keep the visual sequence uncluttered", "end with a clear answer"],
      },
    },
  },
  fern: {
    name: "Fern", url: "https://www.youtube.com/@fern-tv",
    content: {
      appliesWhen: "Crime and investigative-documentary subcategory only",
      benchmarkTraits: ["evidence-led investigative arc", "clear distinction between verified facts and allegations", "visualized context that supports the reporting"],
    },
  },
  markRober: {
    name: "Mark Rober", url: "https://www.youtube.com/@MarkRober",
    output: {
      short_vertical: {
        formatUse: "short experiment excerpt with a visible question and quick payoff",
        benchmarkTraits: ["show the experiment's question immediately", "keep the physical action legible on mobile", "make the result clear before the end"],
      },
      long_landscape: {
        primaryForChannel: true,
        formatUse: "landscape experiment story with a complete setup, test and result",
        benchmarkTraits: ["state the goal and stakes", "show the test rather than only describing it", "explain the result and its limits"],
      },
    },
  },
  mrBeast: {
    name: "MrBeast", url: "https://www.youtube.com/@MrBeast",
    output: {
      short_vertical: {
        formatUse: "short challenge story with a legible premise and standalone payoff",
        benchmarkTraits: ["make the challenge clear in the opening beat", "keep stakes understandable without prior context", "deliver a complete payoff"],
      },
      long_landscape: {
        primaryForChannel: true,
        formatUse: "landscape challenge narrative with sustained progression and resolution",
        benchmarkTraits: ["establish the goal and constraints", "make progress and stakes visible", "resolve the central challenge"],
      },
    },
  },
} as const satisfies Record<string, YoutubeChannelBenchmarkRecord>);

export type YoutubeChannelBenchmarkId = keyof typeof YOUTUBE_CHANNEL_BENCHMARKS;

export function isYoutubeChannelBenchmarkId(value: unknown): value is YoutubeChannelBenchmarkId {
  return typeof value === "string" && Object.hasOwn(YOUTUBE_CHANNEL_BENCHMARKS, value);
}

/** Resolve content-standard references to stable channel identities for other modules. */
export function youtubeBenchmarkIdsFromReferences(
  references: readonly YoutubeChannelBenchmarkReference[],
): readonly YoutubeChannelBenchmarkId[] {
  return Object.freeze([...new Set(references.flatMap(({ benchmarkId }) =>
    benchmarkId && isYoutubeChannelBenchmarkId(benchmarkId) ? [benchmarkId] : []))]);
}

/** Channels with a curated primary output pattern for the registry-wide fallback. */
export function youtubePrimaryOutputBenchmarkIds(): readonly YoutubeChannelBenchmarkId[] {
  return Object.freeze((Object.entries(YOUTUBE_CHANNEL_BENCHMARKS) as [YoutubeChannelBenchmarkId, YoutubeChannelBenchmarkRecord][])
    .flatMap(([id, channel]) => Object.values(channel.output ?? {}).some((profile) => profile?.primaryForChannel) ? [id] : []));
}

export function youtubeContentBenchmark(
  id: YoutubeChannelBenchmarkId,
): YoutubeChannelBenchmarkReference {
  if (!Object.hasOwn(YOUTUBE_CHANNEL_BENCHMARKS, id)) {
    throw new Error(`unknown YouTube channel benchmark ${String(id)}`);
  }
  const channel = YOUTUBE_CHANNEL_BENCHMARKS[id] as YoutubeChannelBenchmarkRecord | undefined;
  if (!channel) throw new Error(`unknown YouTube channel benchmark ${String(id)}`);
  if (!channel.content) {
    throw new Error(`${id} has no content-category benchmark`);
  }
  return Object.freeze({
    benchmarkId: id,
    name: channel.name,
    url: channel.url,
    benchmarkTraits: Object.freeze([...channel.content.benchmarkTraits]),
    ...(channel.content.appliesWhen ? { appliesWhen: channel.content.appliesWhen } : {}),
  });
}

export function youtubeOutputBenchmarks(
  formatId: YoutubeOutputFormatId,
): readonly YoutubeOutputBenchmarkReference[] {
  if (!Object.hasOwn(YOUTUBE_OUTPUT_FORMAT_IDS, formatId)) {
    throw new Error(`unknown YouTube output format ${String(formatId)}`);
  }
  const channels = Object.entries(YOUTUBE_CHANNEL_BENCHMARKS) as [YoutubeChannelBenchmarkId, YoutubeChannelBenchmarkRecord][];
  return Object.freeze(channels.flatMap(([benchmarkId, channel]) => {
    const output = channel.output?.[formatId];
    return output ? [Object.freeze({
      benchmarkId,
      name: channel.name,
      url: channel.url,
      formatUse: output.formatUse,
      benchmarkTraits: Object.freeze([...output.benchmarkTraits]),
      ...(output.primaryForChannel ? { primaryForChannel: true } : {}),
    })] : [];
  }));
}

const YOUTUBE_OUTPUT_FORMAT_IDS: Readonly<Record<YoutubeOutputFormatId, true>> = Object.freeze({
  short_vertical: true,
  long_landscape: true,
  landscape_3_7_min: true,
  music_loop_landscape: true,
});
