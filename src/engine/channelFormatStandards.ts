import type { FamilyKey } from "./families";
import { youtubeContentBenchmark, type YoutubeChannelBenchmarkReference } from "./youtubeChannelBenchmarks";

/** Shared creative and release contract for every YouTube channel format. */
export interface ChannelFormatStandard {
  readonly audienceOutcome: string;
  readonly pacing: string;
  readonly captionsAndOverlays: string;
  readonly recurringCharacters: string;
  readonly music: string;
  readonly unacceptable: readonly string[];
  /** Provisional editorial references; compare broad traits, never copy expression. */
  readonly goldenReferences: readonly YoutubeChannelBenchmarkReference[];
  /** Editorial taxonomy is orthogonal to renderer family and delivery shape. */
  readonly taxonomy: ChannelTaxonomyAssignment;
}

export type YoutubeContentCategoryId =
  | "documentary_factual"
  | "explainers_learning"
  | "narrative_story"
  | "music_atmosphere"
  | "general_content";

export const YOUTUBE_CONTENT_SUBCATEGORY_IDS = [
  "sourced_explainer",
  "cinematic_case_story",
  "instrumental_loop",
  "sleep_meditation",
  "general_short",
  "crime_investigation",
  "whiteboard_explainer",
  "motion_comic",
  "history_lore",
  "quiz_trivia",
  "illustrated_explainer",
  "children_learning",
] as const;

export type YoutubeContentSubcategoryId = typeof YOUTUBE_CONTENT_SUBCATEGORY_IDS[number];
const YOUTUBE_CONTENT_SUBCATEGORY_ID_SET = new Set<string>(YOUTUBE_CONTENT_SUBCATEGORY_IDS);
export function isYoutubeContentSubcategoryId(value: unknown): value is YoutubeContentSubcategoryId {
  return typeof value === "string" && YOUTUBE_CONTENT_SUBCATEGORY_ID_SET.has(value);
}

export interface ChannelTaxonomyAssignment {
  readonly categoryId: YoutubeContentCategoryId;
  readonly categoryLabel: string;
  readonly subcategoryId: YoutubeContentSubcategoryId;
  readonly subcategoryLabel: string;
  /** Inputs are owned by the content subcategory, independent of output format. */
  readonly relevantInputs: readonly string[];
}

const REF = {
  alanChikinChow: youtubeContentBenchmark("alanChikinChow"),
  kurzgesagt: youtubeContentBenchmark("kurzgesagt"),
  vox: youtubeContentBenchmark("vox"),
  veritasium: youtubeContentBenchmark("veritasium"),
  lofiGirl: youtubeContentBenchmark("lofiGirl"),
  honestGuys: youtubeContentBenchmark("honestGuys"),
  tedEd: youtubeContentBenchmark("tedEd"),
  minutePhysics: youtubeContentBenchmark("minutePhysics"),
  threeBlueOneBrown: youtubeContentBenchmark("threeBlueOneBrown"),
  crashCourse: youtubeContentBenchmark("crashCourse"),
  historyDose: youtubeContentBenchmark("historyDose"),
  historyMatters: youtubeContentBenchmark("historyMatters"),
  sesameStreet: youtubeContentBenchmark("sesameStreet"),
  natGeo: youtubeContentBenchmark("natGeo"),
  infographicsShow: youtubeContentBenchmark("infographicsShow"),
  fern: youtubeContentBenchmark("fern"),
} as const;

const STANDARD_RUBRIC = "Compare broad format traits: clarity, pacing, caption legibility, visual hierarchy, and continuity. References are editorial benchmarks, not endorsements. Do not reproduce exact wording, scenes, characters, logos, layouts, or music.";
const REQUIRED_FORMAT_MODULES: Readonly<Record<FamilyKey, readonly string[]>> = {
  narrated_stock: ["topic_select", "script_gen", "story_spine", "timeline_assemble"],
  cinematic: ["script_gen", "visual_matter", "novita_render_video", "timeline_assemble"],
  music_loop: ["music_program_plan", "scene_planner", "music", "loop_clips"],
  sleep: ["script_gen", "narration_tts", "music", "timeline_assemble"],
  shorts: ["script_gen", "hook_craft", "narration_tts", "timeline_assemble"],
  documentary_collage_short: ["documentary_source_plan", "documotion_short", "short_scene_qa"],
  whiteboard: ["whiteboard_scribe", "music", "qa_visual"],
  comic: ["motion_comic", "qa_visual", "upload_draft"],
  loreshort: ["lore_short", "qa_visual", "upload_draft"],
  quizyear: ["quiz_topic_plan", "quiz_topic_safety", "quiz_year", "quiz_critic_spec"],
  illustrated_explainer: ["script_gen", "episode_graph", "scene_compiler", "qa_visual"],
  children_learning: ["curriculum_episode_seed", "learning_contract", "children_show_bible", "child_content_safety"],
};

/** Editorial category/subcategory axes are independent from delivery format. */
export const YOUTUBE_CHANNEL_TAXONOMY: Readonly<Record<FamilyKey, ChannelTaxonomyAssignment>> = {
  narrated_stock: {
    categoryId: "documentary_factual", categoryLabel: "Documentary & factual",
    subcategoryId: "sourced_explainer", subcategoryLabel: "Sourced explainers",
    relevantInputs: ["question or claim", "intended audience", "source links and dates", "desired takeaway"],
  },
  cinematic: {
    categoryId: "documentary_factual", categoryLabel: "Documentary & factual",
    subcategoryId: "cinematic_case_story", subcategoryLabel: "Cinematic case story",
    relevantInputs: ["case or event", "verified timeline", "source links", "known uncertainties", "reenactment disclosure needs"],
  },
  music_loop: {
    categoryId: "music_atmosphere", categoryLabel: "Music & atmosphere",
    subcategoryId: "instrumental_loop", subcategoryLabel: "Instrumental loop",
    relevantInputs: ["music mood and genre", "listener use", "visual setting", "loop seam requirements"],
  },
  sleep: {
    categoryId: "music_atmosphere", categoryLabel: "Music & atmosphere",
    subcategoryId: "sleep_meditation", subcategoryLabel: "Sleep & meditation",
    relevantInputs: ["intended wind-down outcome", "guide voice or no narration", "session intent", "safety exclusions"],
  },
  shorts: {
    categoryId: "general_content", categoryLabel: "General content",
    subcategoryId: "general_short", subcategoryLabel: "General Shorts",
    relevantInputs: ["single takeaway", "first-second hook", "audience", "call to action if needed"],
  },
  documentary_collage_short: {
    categoryId: "documentary_factual", categoryLabel: "Documentary & factual",
    subcategoryId: "crime_investigation", subcategoryLabel: "Crime & investigation",
    relevantInputs: ["verified claims", "primary/source links", "allegation status", "timeline", "privacy and harm limits"],
  },
  whiteboard: {
    categoryId: "explainers_learning", categoryLabel: "Explainers & learning",
    subcategoryId: "whiteboard_explainer", subcategoryLabel: "Whiteboard explainer",
    relevantInputs: ["learning objective", "learner prior knowledge", "verified mechanism", "example or demonstration"],
  },
  comic: {
    categoryId: "narrative_story", categoryLabel: "Narrative & story",
    subcategoryId: "motion_comic", subcategoryLabel: "Motion comic",
    relevantInputs: ["fiction/fact status", "story beats", "character sheets", "dialogue and panel reading time"],
  },
  loreshort: {
    categoryId: "narrative_story", categoryLabel: "Narrative & story",
    subcategoryId: "history_lore", subcategoryLabel: "History & lore",
    relevantInputs: ["topic and era", "verified facts versus legend", "source/canon references", "recurring narrator or characters"],
  },
  quizyear: {
    categoryId: "explainers_learning", categoryLabel: "Explainers & learning",
    subcategoryId: "quiz_trivia", subcategoryLabel: "Quiz & trivia",
    relevantInputs: ["topic range", "audience difficulty", "verified answer key", "explanation depth"],
  },
  illustrated_explainer: {
    categoryId: "explainers_learning", categoryLabel: "Explainers & learning",
    subcategoryId: "illustrated_explainer", subcategoryLabel: "Illustrated explainer",
    relevantInputs: ["learning question", "causal steps", "evidence and data sources", "visual metaphor constraints"],
  },
  children_learning: {
    categoryId: "explainers_learning", categoryLabel: "Explainers & learning",
    subcategoryId: "children_learning", subcategoryLabel: "Children's learning",
    relevantInputs: ["age band", "one learning objective", "adult supervision context", "safe participation cue"],
  },
};

/**
 * Use this catalog in creator selection, identity continuity, QA, and Golden.
 * YouTube's official format guidance: long-form defaults to 16:9; square or
 * vertical uploads up to 3 minutes qualify as Shorts. Shorts duration and
 * canvas follow https://support.google.com/youtube/answer/15424877 and
 * https://support.google.com/youtube/answer/6375112. Captions must be reviewed
 * because automatic captions can be inaccurate:
 * https://support.google.com/youtube/answer/6373554. Channel rules also apply
 * to AI content: https://support.google.com/youtube/answer/9288567.
 */
const YOUTUBE_CHANNEL_FORMAT_STANDARDS_BASE: Readonly<Record<FamilyKey, Omit<ChannelFormatStandard, "taxonomy">>> = {
  narrated_stock: {
    audienceOutcome: "Adults seeking a clear, sourced explanation they can use or reflect on.",
    pacing: "Measured hook, one idea per section, evidence-led payoff.",
    captionsAndOverlays: "Accurate sentence captions; brief source, key-term, and data labels only.",
    recurringCharacters: "No recurring fictional host; preserve the channel narrator voice and visual motifs.",
    music: "Quiet instrumental underscore matched to topic; duck under speech.",
    unacceptable: ["Unsupported factual or financial advice", "fear-based certainty", "rapid decorative text"],
    goldenReferences: [REF.vox, REF.veritasium],
  },
  cinematic: {
    audienceOutcome: "Viewers seeking a respectful, evidence-grounded human story or case explanation.",
    pacing: "Patient setup, evidence in sequence, restrained resolution.",
    captionsAndOverlays: "Readable dialogue captions; discreet dates, locations, and source labels.",
    recurringCharacters: "Keep any recurring narrator or clearly fictionalized reenactment identity consistent and labeled.",
    music: "Restrained cinematic ambient score; never use music to imply evidence or guilt.",
    unacceptable: ["Graphic sensationalism", "invented evidence", "identifiable private-person accusations"],
    goldenReferences: [REF.natGeo, REF.vox],
  },
  music_loop: {
    audienceOutcome: "Listeners seeking a steady, low-distraction atmosphere for work or rest.",
    pacing: "Unhurried, seamless loop with no surprise cuts.",
    captionsAndOverlays: "No persistent captions; one unobtrusive title/artist card, no lyrics unless licensed.",
    recurringCharacters: "Keep the same scene, mascot, wardrobe, palette, and loop motion across releases.",
    music: "Original lofi, downtempo, or ambient instrumental; disclose AI music when required.",
    unacceptable: ["Unlicensed tracks or lyrics", "abrupt loudness changes", "misleading artist attribution"],
    goldenReferences: [REF.lofiGirl],
  },
  sleep: {
    audienceOutcome: "Listeners seeking safe, calming guidance or an uninterrupted wind-down.",
    pacing: "Slow, spacious delivery with gentle transitions and no startling events.",
    captionsAndOverlays: "Optional accurate captions; avoid bright flashes and high-contrast cards.",
    recurringCharacters: "Maintain a stable guide voice and soothing visual palette; avoid introducing a new host each episode.",
    music: "Soft ambient tones, low dynamics, no lyrics or sharp transients.",
    unacceptable: ["Medical promises", "alarm or jump-scare effects", "unsafe sleep or health advice"],
    goldenReferences: [REF.honestGuys],
  },
  shorts: {
    audienceOutcome: "Mobile viewers seeking one useful idea, story beat, or takeaway quickly.",
    pacing: "Immediate hook, one clear progression, payoff before the close.",
    captionsAndOverlays: "Burned-in captions kept within portrait safe areas; emphasize only key phrases.",
    recurringCharacters: "Reuse the same narrator/host voice, avatar, and opening/closing cue when present.",
    music: "Light, rights-cleared rhythmic bed beneath intelligible speech.",
    unacceptable: ["Misleading hooks", "unsafe imitation challenges", "text obscured by Shorts controls"],
    goldenReferences: [REF.alanChikinChow, REF.tedEd, REF.infographicsShow],
  },
  documentary_collage_short: {
    audienceOutcome: "Mobile viewers seeking a brief, source-backed account of a real event or claim.",
    pacing: "Claim, evidence, context, concise resolution; no unsupported jump cuts.",
    captionsAndOverlays: "Portrait-safe captions and source/date labels attached to the specific claim.",
    recurringCharacters: "No invented eyewitness; keep narrator and evidence-board visual grammar consistent.",
    music: "Subtle documentary texture that stays subordinate to narration and evidence.",
    unacceptable: ["Fabricated footage or quotes", "missing provenance", "graphic or exploitative depictions"],
    goldenReferences: [REF.vox, REF.natGeo, REF.fern],
  },
  whiteboard: {
    audienceOutcome: "Learners seeking a concept broken into visible, memorable steps.",
    pacing: "One drawing per spoken idea; pause on important diagrams.",
    captionsAndOverlays: "Accurate captions; keep labels sparse, large, and synchronized with drawing.",
    recurringCharacters: "Use one stable guide/illustrator style and consistent diagram notation.",
    music: "Minimal, upbeat instrumental with low speech-band masking.",
    unacceptable: ["Unsupported claims", "unreadable crowded boards", "visual examples that contradict narration"],
    goldenReferences: [REF.minutePhysics, REF.threeBlueOneBrown],
  },
  comic: {
    audienceOutcome: "Viewers seeking a readable, emotionally coherent story told through panels.",
    pacing: "Hold panels long enough to read; reveal turns follow story beats.",
    captionsAndOverlays: "Dialogue and narration must be readable; never cover faces or essential panel details.",
    recurringCharacters: "Lock character silhouette, face, clothing, age, and key props across every panel and episode.",
    music: "Original score shaped to scene changes; keep dialogue clear and avoid manipulative factual framing.",
    unacceptable: ["Character drift", "unreadable speech bubbles", "unlabeled fictionalization of real events"],
    goldenReferences: [REF.tedEd, REF.historyDose],
  },
  loreshort: {
    audienceOutcome: "Viewers seeking a compact, atmospheric history or lore story with a clear reveal.",
    pacing: "Fast orientation, chronological beats, earned final reveal.",
    captionsAndOverlays: "Portrait-safe captions; dates and names appear at the matching beat.",
    recurringCharacters: "Preserve recurring narrator and any named figure's age, clothing, and visual identifiers.",
    music: "Atmospheric cinematic instrumental, rising gently without drowning the voice.",
    unacceptable: ["Myth presented as fact", "fabricated source detail", "decontextualized violence"],
    goldenReferences: [REF.historyDose, REF.historyMatters, REF.natGeo],
  },
  quizyear: {
    audienceOutcome: "Players seeking a fair, enjoyable knowledge challenge and a satisfying reveal.",
    pacing: "Consistent question, readable timer, answer, brief explanation.",
    captionsAndOverlays: "Large high-contrast question/options/timer; captions do not reveal answers early.",
    recurringCharacters: "Keep quiz host voice, category colors, timer design, and scoring rules stable.",
    music: "Light instrumental game-show pulse; no lyrics competing with question reading.",
    unacceptable: ["Ambiguous or incorrect answer key", "unreadable timer", "rigged difficulty or misleading score"],
    goldenReferences: [REF.crashCourse, REF.tedEd],
  },
  illustrated_explainer: {
    audienceOutcome: "Learners seeking a clear causal explanation supported by diagrams and examples.",
    pacing: "Question, causal steps, evidence, concise synthesis.",
    captionsAndOverlays: "Accurate captions; labels and charts cite source/date and remain legible on mobile.",
    recurringCharacters: "Keep original vector characters, shapes, palette, and chart conventions consistent.",
    music: "Warm, restrained instrumental; support focus and preserve voice clarity.",
    unacceptable: ["Unsourced data visualizations", "distorted chart scales", "decorative characters implying evidence"],
    goldenReferences: [REF.kurzgesagt, REF.vox],
  },
  children_learning: {
    audienceOutcome: "Children in the declared age band learning one safe, observable skill or idea with a caring adult.",
    pacing: "Gentle repetition, simple steps, clear pause for participation.",
    captionsAndOverlays: "Large age-appropriate words; simple captions; no distracting rapid flashes or clutter.",
    recurringCharacters: "Preserve approved character designs, voices, relationships, and safe behavior across episodes.",
    music: "Gentle original melody with moderate dynamics and no startling effects.",
    unacceptable: ["Unsafe imitation", "adult themes or manipulative requests to children", "unreviewed child-directed release"],
    goldenReferences: [REF.sesameStreet, REF.tedEd],
  },
};

export const YOUTUBE_CHANNEL_FORMAT_STANDARDS: Readonly<Record<FamilyKey, ChannelFormatStandard>> =
  Object.fromEntries(Object.entries(YOUTUBE_CHANNEL_FORMAT_STANDARDS_BASE).map(([family, standard]) => [
    family,
    { ...standard, taxonomy: YOUTUBE_CHANNEL_TAXONOMY[family as FamilyKey] },
  ])) as Record<FamilyKey, ChannelFormatStandard>;

export function channelFormatStandard(family: FamilyKey): ChannelFormatStandard {
  return YOUTUBE_CHANNEL_FORMAT_STANDARDS[family];
}

const CHANNEL_STANDARDS_BY_SUBCATEGORY: Readonly<Record<YoutubeContentSubcategoryId, ChannelFormatStandard>> =
  Object.fromEntries(Object.values(YOUTUBE_CHANNEL_FORMAT_STANDARDS).map((standard) => [
    standard.taxonomy.subcategoryId,
    standard,
  ])) as Record<YoutubeContentSubcategoryId, ChannelFormatStandard>;

/**
 * Resolve the editorial standard independently from the renderer family.
 * The family default preserves older callers; new pipelines can pair any
 * registered content subcategory with a compatible execution adapter.
 */
export function resolveChannelFormatStandard(
  family: FamilyKey,
  subcategoryId?: YoutubeContentSubcategoryId,
): ChannelFormatStandard {
  if (!subcategoryId) return channelFormatStandard(family);
  const standard = CHANNEL_STANDARDS_BY_SUBCATEGORY[subcategoryId];
  if (!standard) throw new Error(`unknown YouTube content subcategory ${String(subcategoryId)}`);
  return standard;
}

/** Confirm the actual selected family graph includes its established format modules. */
export function channelFormatModuleFindings(family: FamilyKey, modules: readonly string[]): string[] {
  const selected = new Set(modules);
  const mandatoryFormatModules = ["channel_output_format", "channel_format_identity", "qa_visual"] as const;
  return [...mandatoryFormatModules, ...REQUIRED_FORMAT_MODULES[family]]
    .filter((module) => !selected.has(module))
    .map((module) => `selected ${family} pipeline is missing required format module ${module}`);
}

/** Final visual-review criterion: sampled frames are checked against the named format anchors and frozen channel identity. */
export function channelFormatReferenceCriterion(
  family: FamilyKey,
  frozenIdentity?: Readonly<{ visualIdentity?: unknown; recurringCharacterIds?: unknown; outputFormat?: unknown; standard?: unknown }>,
): { id: string; scope: "global"; criterion: string } {
  const selectedStandard = frozenIdentity?.standard && typeof frozenIdentity.standard === "object"
    ? frozenIdentity.standard as ChannelFormatStandard
    : undefined;
  const standard = selectedStandard?.taxonomy?.subcategoryId
    ? selectedStandard
    : channelFormatStandard(family);
  const references = standard.goldenReferences
    .map(({ name, url, benchmarkTraits, appliesWhen }) =>
      `${name} (${url})${appliesWhen ? ` — applies to: ${appliesWhen}` : ""} — benchmark traits: ${benchmarkTraits.join(", ")}`)
    .join("; ");
  const visualIdentity = typeof frozenIdentity?.visualIdentity === "string" ? frozenIdentity.visualIdentity.trim() : "";
  const characterIds = Array.isArray(frozenIdentity?.recurringCharacterIds)
    ? frozenIdentity.recurringCharacterIds.filter((value): value is string => typeof value === "string").join(", ")
    : "";
  const identity = [
    visualIdentity ? `frozen channel visual identity: ${visualIdentity}` : "",
    characterIds ? `recurring character IDs: ${characterIds}` : "",
  ].filter(Boolean).join("; ");
  const outputFormat = frozenIdentity?.outputFormat && typeof frozenIdentity.outputFormat === "object"
    ? frozenIdentity.outputFormat as Record<string, unknown>
    : undefined;
  const outputReferences = Array.isArray(outputFormat?.["benchmarkReferences"])
    ? outputFormat["benchmarkReferences"].flatMap((reference) => {
        if (!reference || typeof reference !== "object" || Array.isArray(reference)) return [];
        const row = reference as Record<string, unknown>;
        const traits = Array.isArray(row["benchmarkTraits"])
          ? row["benchmarkTraits"].filter((trait): trait is string => typeof trait === "string")
          : [];
        if (typeof row["name"] !== "string" || typeof row["url"] !== "string" || traits.length === 0) return [];
        const formatUse = typeof row["formatUse"] === "string" ? ` (${row["formatUse"]})` : "";
        return [`${row["name"]}${formatUse} (${row["url"]}) — broad traits: ${traits.join(", ")}`];
      })
    : [];
  const frozenContentReferences = Array.isArray(outputFormat?.["contentBenchmarkReferences"])
    ? outputFormat["contentBenchmarkReferences"].flatMap((reference) => {
        if (!reference || typeof reference !== "object" || Array.isArray(reference)) return [];
        const row = reference as Record<string, unknown>;
        const traits = Array.isArray(row["benchmarkTraits"])
          ? row["benchmarkTraits"].filter((trait): trait is string => typeof trait === "string")
          : [];
        if (typeof row["name"] !== "string" || typeof row["url"] !== "string" || traits.length === 0) return [];
        const appliesWhen = typeof row["appliesWhen"] === "string" ? ` — applies to: ${row["appliesWhen"]}` : "";
        return [`${row["name"]} (${row["url"]})${appliesWhen} — benchmark traits: ${traits.join(", ")}`];
      })
    : [];
  const contentReferenceGuidance = frozenContentReferences.length > 0
    ? frozenContentReferences.join("; ")
    : standard.goldenReferences
      .map(({ name, url, benchmarkTraits, appliesWhen }) =>
        `${name} (${url})${appliesWhen ? ` — applies to: ${appliesWhen}` : ""} — benchmark traits: ${benchmarkTraits.join(", ")}`)
      .join("; ");
  const outputIntent = outputFormat
    ? ` Selected output contract: ${String(outputFormat["label"] ?? outputFormat["formatId"])}; ${String(outputFormat["aspectRatio"])}; target ${String(outputFormat["targetSeconds"])} seconds.`
    : " Output aspect ratio and duration are governed by the separate channel_output_format module.";
  const outputReferenceGuidance = outputReferences.length > 0
    ? ` Output-format reference channels: ${outputReferences.join("; ")}. Compare only broad pacing, readability, and structure; do not imitate their expression.`
    : " Output-format reference channels are missing from the independent channel_output_format contract.";
  return {
    id: `youtube-format-reference-${family}`,
    scope: "global",
    criterion: `Content category: ${standard.taxonomy.categoryLabel}; subcategory: ${standard.taxonomy.subcategoryLabel}. Required context inputs: ${standard.taxonomy.relevantInputs.join(", ")}.${outputIntent}${outputReferenceGuidance} Compare every sampled broad-review batch against the content standards and the selected output-format benchmarks below. ${STANDARD_RUBRIC} Content intent: ${standard.audienceOutcome}; pacing: ${standard.pacing}; captions/overlays: ${standard.captionsAndOverlays}. Compare the visible result to the named references only through their listed broad traits; the reference videos themselves are not supplied, so do not claim direct frame-to-frame comparison or access to them. ${identity ? `Also check this video against its frozen channel identity: ${identity}. This same identity contract is reused across episodes; unexplained visual drift within the sampled video fails.` : "Check that the same channel identity remains coherent across all sampled scenes."} Flag unacceptable patterns only when sampled evidence supports them: ${standard.unacceptable.join("; ")}. Content references: ${contentReferenceGuidance || references}. Do not imitate specific creative expression. Narrator voice and music are audio-only requirements; this visual criterion excludes them because the separate audio QA stage owns those checks.`,
  };
}

export function channelFormatPromptGuidance(identity: unknown): string | undefined {
  if (!identity || typeof identity !== "object") return undefined;
  const row = identity as Record<string, unknown>;
  const standard = row.standard as ChannelFormatStandard | undefined;
  if (typeof row.family !== "string" || !standard) return undefined;
  const references = standard.goldenReferences
    .map(({ name, benchmarkTraits, appliesWhen }) => `${name}${appliesWhen ? ` (only ${appliesWhen})` : ""}: ${benchmarkTraits.join(", ")}`)
    .join("; ");
  return `Frozen content category: ${standard.taxonomy.categoryLabel}; subcategory: ${standard.taxonomy.subcategoryLabel}. Relevant inputs: ${standard.taxonomy.relevantInputs.join(", ")}. Output shape and duration are resolved independently by channel_output_format. Current execution adapter: ${row.family}. Creative intent: ${standard.audienceOutcome} Pacing: ${standard.pacing} Captions/overlays: ${standard.captionsAndOverlays} Recurring identity: ${String(row.visualIdentity ?? standard.recurringCharacters)} Music: ${standard.music} Avoid: ${standard.unacceptable.join("; ")} Content reference benchmarks: ${references}. Use only these general creative traits; never copy a reference channel's specific expression.`.slice(0, 2400);
}

/** Structured per-video identity contract, frozen from the channel's stable profile. */
export function buildChannelVideoIdentityContract(input: {
  family: FamilyKey;
  contentStandardId?: YoutubeContentSubcategoryId;
  channelName: string;
  visualIdentity?: string;
  narratorIdentity?: string;
  recurringCharacterIds?: readonly string[];
  outputFormat?: Readonly<Record<string, unknown>>;
}): Record<string, unknown> {
  const standard = resolveChannelFormatStandard(input.family, input.contentStandardId);
  return {
    version: "youtube-channel-identity/v1",
    family: input.family,
    contentStandardId: standard.taxonomy.subcategoryId,
    channelName: input.channelName,
    visualIdentity: input.visualIdentity?.trim() || standard.recurringCharacters,
    narratorIdentity: input.narratorIdentity?.trim() || "Use the channel's established narrator voice and delivery.",
    recurringCharacterIds: [...(input.recurringCharacterIds ?? [])],
    ...(input.outputFormat ? { outputFormat: input.outputFormat } : {}),
    standard,
    references: standard.goldenReferences,
    referenceRubric: STANDARD_RUBRIC,
    consistencyRule: "Reuse this exact identity contract in every scene and every episode; compare sampled scenes against it in final QA. Changes require an explicit channel-profile revision.",
  };
}

/** Deterministic checks used by channel QA; expected rules come from the canonical catalog. */
export function channelFormatQualityFindings(input: {
  family: FamilyKey;
  durationSeconds: number;
  aspectRatio: string;
  outputFormat?: Readonly<{
    formatId?: unknown;
    aspectRatio?: unknown;
    minimumSeconds?: unknown;
    maximumSeconds?: unknown;
    benchmarkReferences?: unknown;
    contentBenchmarkReferences?: unknown;
  }>;
  captionReviewed: boolean;
  musicDescription: string;
  unacceptableContent?: readonly string[];
}): string[] {
  const findings: string[] = [];
  if (!input.outputFormat) {
    findings.push("the independent output-format module contract is missing");
  }
  const outputMinimum = Number(input.outputFormat?.minimumSeconds);
  const outputMaximum = Number(input.outputFormat?.maximumSeconds);
  const minimumSeconds = outputMinimum;
  const maximumSeconds = outputMaximum;
  const outputAspectRatio = typeof input.outputFormat?.aspectRatio === "string"
    ? input.outputFormat.aspectRatio
    : undefined;
  if (!Number.isFinite(minimumSeconds) || !Number.isFinite(maximumSeconds)) {
    findings.push("the output-format module contract has no valid duration range");
  } else if (input.durationSeconds < minimumSeconds || input.durationSeconds > maximumSeconds) {
    findings.push(`duration must be ${minimumSeconds}–${maximumSeconds} seconds`);
  }
  if (!outputAspectRatio) findings.push("the output-format module contract has no aspect ratio");
  else if (input.aspectRatio !== outputAspectRatio) findings.push(`aspect ratio must be ${outputAspectRatio}`);
  if (!Array.isArray(input.outputFormat?.benchmarkReferences) || input.outputFormat.benchmarkReferences.length === 0) {
    findings.push("the output-format module contract has no successful-channel references");
  }
  if (!Array.isArray(input.outputFormat?.contentBenchmarkReferences) || input.outputFormat.contentBenchmarkReferences.length === 0) {
    findings.push("the output-format module contract has no category-specific successful-channel references");
  }
  if (!input.captionReviewed) findings.push("captions require human review against the final audio");
  if (!input.musicDescription.trim()) findings.push("music must be specified against the channel standard");
  for (const risk of input.unacceptableContent ?? []) findings.push(`unacceptable content risk: ${risk}`);
  return findings;
}
