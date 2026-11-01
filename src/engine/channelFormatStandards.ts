import type { FamilyKey } from "./families";

/** Shared creative and release contract for every YouTube channel format. */
export interface ChannelFormatStandard {
  readonly audienceOutcome: string;
  readonly lengthSeconds: readonly [number, number];
  readonly aspectRatio: "16:9" | "9:16" | "1:1";
  readonly pacing: string;
  readonly captionsAndOverlays: string;
  readonly recurringCharacters: string;
  readonly music: string;
  readonly unacceptable: readonly string[];
  /** Provisional editorial references; compare broad traits, never copy expression. */
  readonly goldenReferences: readonly {
    readonly name: string;
    readonly url: string;
    readonly benchmarkTraits: readonly string[];
  }[];
}

const REF = {
  kurzgesagt: {
    name: "Kurzgesagt", url: "https://www.youtube.com/@kurzgesagt",
    benchmarkTraits: ["one clear explanatory arc", "readable diagrams and visual metaphors", "consistent illustration language"],
  },
  vox: {
    name: "Vox", url: "https://www.youtube.com/@Vox",
    benchmarkTraits: ["evidence-led explainer structure", "context before conclusion", "restrained labels tied to the claim"],
  },
  veritasium: {
    name: "Veritasium", url: "https://www.youtube.com/@veritasium",
    benchmarkTraits: ["question-led progression", "visible demonstrations where useful", "a result explained in context"],
  },
  lofiGirl: {
    name: "Lofi Girl", url: "https://www.youtube.com/@LofiGirl",
    benchmarkTraits: ["recognizable recurring scene", "subtle ambient motion", "uninterrupted listening-first pacing"],
  },
  honestGuys: {
    name: "The Honest Guys", url: "https://www.youtube.com/@TheHonestGuys",
    benchmarkTraits: ["gentle narration", "spacious pauses", "low-stimulation transitions"],
  },
  tedEd: {
    name: "TED-Ed", url: "https://www.youtube.com/@TEDEd",
    benchmarkTraits: ["one focused question or idea", "compact animated explanation", "clear payoff"],
  },
  minutePhysics: {
    name: "minutephysics", url: "https://www.youtube.com/@minutephysics",
    benchmarkTraits: ["simple diagrams", "one concept per visual beat", "short, legible labels"],
  },
  crashCourse: {
    name: "CrashCourse", url: "https://www.youtube.com/@crashcourse",
    benchmarkTraits: ["organized lesson sections", "consistent teaching voice and graphics", "brief recaps that reinforce learning"],
  },
  historyDose: {
    name: "History Dose", url: "https://www.youtube.com/@HistoryDose",
    benchmarkTraits: ["compact historical arc", "clear temporal and place context", "scene changes that follow the story"],
  },
  sesameStreet: {
    name: "Sesame Street", url: "https://www.youtube.com/@SesameStreet",
    benchmarkTraits: ["warm character-led teaching", "repetition that supports learning", "safe participation cues"],
  },
  natGeo: {
    name: "National Geographic", url: "https://www.youtube.com/@NatGeo",
    benchmarkTraits: ["observational real-world storytelling", "clear place and human context", "restrained treatment of serious subjects"],
  },
  infographicsShow: {
    name: "The Infographics Show", url: "https://www.youtube.com/@TheInfographicsShow",
    benchmarkTraits: ["one legible central idea", "simplified visual sequence", "clear progression from setup to payoff"],
  },
} as const;

const SHORT = [15, 60] as const;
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
export const YOUTUBE_CHANNEL_FORMAT_STANDARDS: Readonly<Record<FamilyKey, ChannelFormatStandard>> = {
  narrated_stock: {
    audienceOutcome: "Adults seeking a clear, sourced explanation they can use or reflect on.",
    lengthSeconds: [60, 3600], aspectRatio: "16:9", pacing: "Measured hook, one idea per section, evidence-led payoff.",
    captionsAndOverlays: "Accurate sentence captions; brief source, key-term, and data labels only.",
    recurringCharacters: "No recurring fictional host; preserve the channel narrator voice and visual motifs.",
    music: "Quiet instrumental underscore matched to topic; duck under speech.",
    unacceptable: ["Unsupported factual or financial advice", "fear-based certainty", "rapid decorative text"],
    goldenReferences: [REF.vox, REF.veritasium],
  },
  cinematic: {
    audienceOutcome: "Viewers seeking a respectful, evidence-grounded human story or case explanation.",
    lengthSeconds: [60, 300], aspectRatio: "16:9", pacing: "Patient setup, evidence in sequence, restrained resolution.",
    captionsAndOverlays: "Readable dialogue captions; discreet dates, locations, and source labels.",
    recurringCharacters: "Keep any recurring narrator or clearly fictionalized reenactment identity consistent and labeled.",
    music: "Restrained cinematic ambient score; never use music to imply evidence or guilt.",
    unacceptable: ["Graphic sensationalism", "invented evidence", "identifiable private-person accusations"],
    goldenReferences: [REF.natGeo, REF.vox],
  },
  music_loop: {
    audienceOutcome: "Listeners seeking a steady, low-distraction atmosphere for work or rest.",
    lengthSeconds: [3600, 28800], aspectRatio: "16:9", pacing: "Unhurried, seamless loop with no surprise cuts.",
    captionsAndOverlays: "No persistent captions; one unobtrusive title/artist card, no lyrics unless licensed.",
    recurringCharacters: "Keep the same scene, mascot, wardrobe, palette, and loop motion across releases.",
    music: "Original lofi, downtempo, or ambient instrumental; disclose AI music when required.",
    unacceptable: ["Unlicensed tracks or lyrics", "abrupt loudness changes", "misleading artist attribution"],
    goldenReferences: [REF.lofiGirl],
  },
  sleep: {
    audienceOutcome: "Listeners seeking safe, calming guidance or an uninterrupted wind-down.",
    lengthSeconds: [60, 3600], aspectRatio: "16:9", pacing: "Slow, spacious delivery with gentle transitions and no startling events.",
    captionsAndOverlays: "Optional accurate captions; avoid bright flashes and high-contrast cards.",
    recurringCharacters: "Maintain a stable guide voice and soothing visual palette; avoid introducing a new host each episode.",
    music: "Soft ambient tones, low dynamics, no lyrics or sharp transients.",
    unacceptable: ["Medical promises", "alarm or jump-scare effects", "unsafe sleep or health advice"],
    goldenReferences: [REF.honestGuys],
  },
  shorts: {
    audienceOutcome: "Mobile viewers seeking one useful idea, story beat, or takeaway quickly.",
    lengthSeconds: SHORT, aspectRatio: "9:16", pacing: "Immediate hook, one clear progression, payoff before the close.",
    captionsAndOverlays: "Burned-in captions kept within portrait safe areas; emphasize only key phrases.",
    recurringCharacters: "Reuse the same narrator/host voice, avatar, and opening/closing cue when present.",
    music: "Light, rights-cleared rhythmic bed beneath intelligible speech.",
    unacceptable: ["Misleading hooks", "unsafe imitation challenges", "text obscured by Shorts controls"],
    goldenReferences: [REF.tedEd, REF.infographicsShow],
  },
  documentary_collage_short: {
    audienceOutcome: "Mobile viewers seeking a brief, source-backed account of a real event or claim.",
    lengthSeconds: SHORT, aspectRatio: "9:16", pacing: "Claim, evidence, context, concise resolution; no unsupported jump cuts.",
    captionsAndOverlays: "Portrait-safe captions and source/date labels attached to the specific claim.",
    recurringCharacters: "No invented eyewitness; keep narrator and evidence-board visual grammar consistent.",
    music: "Subtle documentary texture that stays subordinate to narration and evidence.",
    unacceptable: ["Fabricated footage or quotes", "missing provenance", "graphic or exploitative depictions"],
    goldenReferences: [REF.vox, REF.natGeo],
  },
  whiteboard: {
    audienceOutcome: "Learners seeking a concept broken into visible, memorable steps.",
    lengthSeconds: [60, 600], aspectRatio: "16:9", pacing: "One drawing per spoken idea; pause on important diagrams.",
    captionsAndOverlays: "Accurate captions; keep labels sparse, large, and synchronized with drawing.",
    recurringCharacters: "Use one stable guide/illustrator style and consistent diagram notation.",
    music: "Minimal, upbeat instrumental with low speech-band masking.",
    unacceptable: ["Unsupported claims", "unreadable crowded boards", "visual examples that contradict narration"],
    goldenReferences: [REF.minutePhysics, REF.crashCourse],
  },
  comic: {
    audienceOutcome: "Viewers seeking a readable, emotionally coherent story told through panels.",
    lengthSeconds: [88, 264], aspectRatio: "16:9", pacing: "Hold panels long enough to read; reveal turns follow story beats.",
    captionsAndOverlays: "Dialogue and narration must be readable; never cover faces or essential panel details.",
    recurringCharacters: "Lock character silhouette, face, clothing, age, and key props across every panel and episode.",
    music: "Original score shaped to scene changes; keep dialogue clear and avoid manipulative factual framing.",
    unacceptable: ["Character drift", "unreadable speech bubbles", "unlabeled fictionalization of real events"],
    goldenReferences: [REF.tedEd, REF.historyDose],
  },
  loreshort: {
    audienceOutcome: "Viewers seeking a compact, atmospheric history or lore story with a clear reveal.",
    lengthSeconds: [36, 96], aspectRatio: "9:16", pacing: "Fast orientation, chronological beats, earned final reveal.",
    captionsAndOverlays: "Portrait-safe captions; dates and names appear at the matching beat.",
    recurringCharacters: "Preserve recurring narrator and any named figure's age, clothing, and visual identifiers.",
    music: "Atmospheric cinematic instrumental, rising gently without drowning the voice.",
    unacceptable: ["Myth presented as fact", "fabricated source detail", "decontextualized violence"],
    goldenReferences: [REF.historyDose, REF.natGeo],
  },
  quizyear: {
    audienceOutcome: "Players seeking a fair, enjoyable knowledge challenge and a satisfying reveal.",
    lengthSeconds: [80, 80], aspectRatio: "16:9", pacing: "Consistent question, readable timer, answer, brief explanation.",
    captionsAndOverlays: "Large high-contrast question/options/timer; captions do not reveal answers early.",
    recurringCharacters: "Keep quiz host voice, category colors, timer design, and scoring rules stable.",
    music: "Light instrumental game-show pulse; no lyrics competing with question reading.",
    unacceptable: ["Ambiguous or incorrect answer key", "unreadable timer", "rigged difficulty or misleading score"],
    goldenReferences: [REF.crashCourse, REF.tedEd],
  },
  illustrated_explainer: {
    audienceOutcome: "Learners seeking a clear causal explanation supported by diagrams and examples.",
    lengthSeconds: [60, 900], aspectRatio: "16:9", pacing: "Question, causal steps, evidence, concise synthesis.",
    captionsAndOverlays: "Accurate captions; labels and charts cite source/date and remain legible on mobile.",
    recurringCharacters: "Keep original vector characters, shapes, palette, and chart conventions consistent.",
    music: "Warm, restrained instrumental; support focus and preserve voice clarity.",
    unacceptable: ["Unsourced data visualizations", "distorted chart scales", "decorative characters implying evidence"],
    goldenReferences: [REF.kurzgesagt, REF.vox],
  },
  children_learning: {
    audienceOutcome: "Children in the declared age band learning one safe, observable skill or idea with a caring adult.",
    lengthSeconds: [60, 360], aspectRatio: "16:9", pacing: "Gentle repetition, simple steps, clear pause for participation.",
    captionsAndOverlays: "Large age-appropriate words; simple captions; no distracting rapid flashes or clutter.",
    recurringCharacters: "Preserve approved character designs, voices, relationships, and safe behavior across episodes.",
    music: "Gentle original melody with moderate dynamics and no startling effects.",
    unacceptable: ["Unsafe imitation", "adult themes or manipulative requests to children", "unreviewed child-directed release"],
    goldenReferences: [REF.sesameStreet, REF.tedEd],
  },
};

export function channelFormatStandard(family: FamilyKey): ChannelFormatStandard {
  return YOUTUBE_CHANNEL_FORMAT_STANDARDS[family];
}

/** Confirm the actual selected family graph includes its established format modules. */
export function channelFormatModuleFindings(family: FamilyKey, modules: readonly string[]): string[] {
  const selected = new Set(modules);
  const mandatoryFormatModules = ["channel_format_identity", "qa_visual"] as const;
  return [...mandatoryFormatModules, ...REQUIRED_FORMAT_MODULES[family]]
    .filter((module) => !selected.has(module))
    .map((module) => `selected ${family} pipeline is missing required format module ${module}`);
}

/** Final visual-review criterion: sampled frames are checked against the named format anchors and frozen channel identity. */
export function channelFormatReferenceCriterion(
  family: FamilyKey,
  frozenIdentity?: Readonly<{ visualIdentity?: unknown; recurringCharacterIds?: unknown }>,
): { id: string; scope: "global"; criterion: string } {
  const standard = channelFormatStandard(family);
  const references = standard.goldenReferences
    .map(({ name, url, benchmarkTraits }) => `${name} (${url}) — benchmark traits: ${benchmarkTraits.join(", ")}`)
    .join("; ");
  const visualIdentity = typeof frozenIdentity?.visualIdentity === "string" ? frozenIdentity.visualIdentity.trim() : "";
  const characterIds = Array.isArray(frozenIdentity?.recurringCharacterIds)
    ? frozenIdentity.recurringCharacterIds.filter((value): value is string => typeof value === "string").join(", ")
    : "";
  const identity = [
    visualIdentity ? `frozen channel visual identity: ${visualIdentity}` : "",
    characterIds ? `recurring character IDs: ${characterIds}` : "",
  ].filter(Boolean).join("; ");
  return {
    id: `youtube-format-reference-${family}`,
    scope: "global",
    criterion: `Compare every sampled broad-review batch against the format and named-channel benchmarks below. ${STANDARD_RUBRIC} Target format: ${standard.audienceOutcome}; pacing: ${standard.pacing}; captions/overlays: ${standard.captionsAndOverlays}. Compare the visible result to the named references only through their listed broad traits; the reference videos themselves are not supplied, so do not claim direct frame-to-frame comparison or access to them. ${identity ? `Also check this video against its frozen channel identity: ${identity}. This same identity contract is reused across episodes; unexplained visual drift within the sampled video fails.` : "Check that the same channel identity remains coherent across all sampled scenes."} Flag unacceptable patterns only when sampled evidence supports them: ${standard.unacceptable.join("; ")}. References: ${references}. Do not imitate specific creative expression. Narrator voice and music are audio-only requirements; this visual criterion excludes them because the separate audio QA stage owns those checks.`,
  };
}

export function channelFormatPromptGuidance(identity: unknown): string | undefined {
  if (!identity || typeof identity !== "object") return undefined;
  const row = identity as Record<string, unknown>;
  const standard = row.standard as ChannelFormatStandard | undefined;
  if (typeof row.family !== "string" || !standard) return undefined;
  const references = standard.goldenReferences
    .map(({ name, benchmarkTraits }) => `${name}: ${benchmarkTraits.join(", ")}`)
    .join("; ");
  return `Frozen ${row.family} format: ${standard.audienceOutcome} Length ${standard.lengthSeconds.join("–")} seconds, ${standard.aspectRatio}. Pacing: ${standard.pacing} Captions/overlays: ${standard.captionsAndOverlays} Recurring identity: ${String(row.visualIdentity ?? standard.recurringCharacters)} Music: ${standard.music} Avoid: ${standard.unacceptable.join("; ")} Broad reference benchmarks: ${references}. Use only these general format traits; never copy a reference channel's specific expression.`.slice(0, 1800);
}

/** Structured per-video identity contract, frozen from the channel's stable profile. */
export function buildChannelVideoIdentityContract(input: {
  family: FamilyKey;
  channelName: string;
  visualIdentity?: string;
  narratorIdentity?: string;
  recurringCharacterIds?: readonly string[];
}): Record<string, unknown> {
  const standard = channelFormatStandard(input.family);
  return {
    version: "youtube-channel-identity/v1",
    family: input.family,
    channelName: input.channelName,
    visualIdentity: input.visualIdentity?.trim() || standard.recurringCharacters,
    narratorIdentity: input.narratorIdentity?.trim() || "Use the channel's established narrator voice and delivery.",
    recurringCharacterIds: [...(input.recurringCharacterIds ?? [])],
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
  captionReviewed: boolean;
  musicDescription: string;
  unacceptableContent?: readonly string[];
}): string[] {
  const standard = channelFormatStandard(input.family);
  const findings: string[] = [];
  if (input.durationSeconds < standard.lengthSeconds[0] || input.durationSeconds > standard.lengthSeconds[1]) {
    findings.push(`duration must be ${standard.lengthSeconds[0]}–${standard.lengthSeconds[1]} seconds`);
  }
  if (input.aspectRatio !== standard.aspectRatio) findings.push(`aspect ratio must be ${standard.aspectRatio}`);
  if (!input.captionReviewed) findings.push("captions require human review against the final audio");
  if (!input.musicDescription.trim()) findings.push("music must be specified against the channel standard");
  for (const risk of input.unacceptableContent ?? []) findings.push(`unacceptable content risk: ${risk}`);
  return findings;
}
