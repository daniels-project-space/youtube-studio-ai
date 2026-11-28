import { OwnerLockBadge } from "@/components/OwnerLockBadge";
import Link from "next/link";
import { GOLDEN_MODULES, type GoldenModule } from "@/engine/golden";
import {
  catalogExecutionAvailability,
  catalogExecutionBinding,
  GOLDEN_PROMOTION_PROOFS,
} from "@/engine/goldenExecution";
import { certifiedFamilyAdmission } from "@/engine/certifiedFamilyAdmission";
import { FAMILIES, FAMILY_KEYS } from "@/engine/families";
import { MINIMUM_VIDEO_FOUNDATION_TEMPLATE } from "@/engine/minimumVideoFoundation";
import {
  goldenProofMediaExclusion,
  goldenProofMediaInventorySummary,
  goldenProofMediaPresentation,
  goldenProofMediaSuccessorQueue,
  type GoldenProofMediaKind,
  type GoldenProofMediaPresentation,
  type GoldenProofMediaSuccessorRequirement,
} from "@/engine/goldenProofMedia";
import { ProductionRouteQualificationCard } from "@/components/ProductionRouteQualificationCard";
import { NicheMotionGlyph, type ChannelMotionMotif } from "@/components/NicheMotionGlyph";
import { moduleContractSurface, type ModuleContractSurface } from "@/engine/moduleContractSurface";
import { GoldenImages } from "./GoldenImages";
import { moduleSalesPitch } from "./moduleSalesPitches";
import styles from "./golden.module.css";

/* ============================ proof data ============================== *
 * Each module shows AT MOST its two best examples (take2). Arrays are
 * ordered best-first; the render slices to two.                          */

type ImageProof = {
  id: string;
  src: string;
  alt: string;
  status: GoldenProofMediaPresentation["status"];
  sha256: string;
};

function referenceMedia(id: string, kind: GoldenProofMediaKind): GoldenProofMediaPresentation {
  return goldenProofMediaPresentation(id, "reference", kind);
}

function contextMedia(id: string, kind: GoldenProofMediaKind): GoldenProofMediaPresentation {
  return goldenProofMediaPresentation(id, "context", kind);
}

function referenceImage(id: string, alt: string): ImageProof {
  const media = referenceMedia(id, "image");
  return { id: media.id, src: media.url, alt, status: media.status, sha256: media.sha256 };
}

function contextImage(id: string, alt: string): ImageProof {
  const media = contextMedia(id, "image");
  return { id: media.id, src: media.url, alt, status: media.status, sha256: media.sha256 };
}

const PROOFS: ImageProof[] = [
  referenceImage("thumbnail-hannibal-image", "Rome's Worst Nightmare"),
  referenceImage("thumbnail-rich-image", "How the Rich Hide Money"),
  referenceImage("thumbnail-samurai-image", "Kyoto Burns"),
  referenceImage("thumbnail-scandal-image", "Sold for Lies"),
  referenceImage("thumbnail-stoic-anger-image", "The Quiet Stoic — Anger Is Weakness"),
  referenceImage("thumbnail-stoic-memento-image", "The Quiet Stoic — Memento Mori"),
];

const CINEMATIC_PROOFS: ImageProof[] = [
  contextImage("cinematic-cash-image", "Legacy cinematic exploration — visible-face reference, not approved for faceless Casefile"),
  contextImage("cinematic-handshake-image", "Legacy cinematic exploration — visible-face reference, not approved for faceless Casefile"),
];

const CINEMATIC_IDENTITY_HOLD =
  "Reference hold: these legacy stills contain a distinctive photorealistic face. They are not an approved visual target for source-bound Casefile work. That route requires the reviewed faceless mannequin cast, wardrobe and prop locks, motion-clip review, exact edit binding, and a promoted multi-shot render before it can be shown as Golden evidence.";

interface VideoProof { media: GoldenProofMediaPresentation; poster?: GoldenProofMediaPresentation; device: string; meta: string }

function videoProof(mediaId: string, posterId: string | undefined, device: string, meta: string): VideoProof {
  return {
    media: referenceMedia(mediaId, "video"),
    poster: posterId ? referenceMedia(posterId, "image") : undefined,
    device,
    meta,
  };
}

function contextClipProof(mediaId: string, posterId: string, device: string, meta: string): VideoProof {
  return {
    media: contextMedia(mediaId, "video"),
    poster: referenceMedia(posterId, "image"),
    device,
    meta,
  };
}

const DOCU_PROOFS: VideoProof[] = [
  // The paired still was explicitly rejected as thumbnail craft evidence. The
  // video remains a reference, but must render without promoting that still as
  // its poster.
  videoProof("documotion-robbery-video", undefined, "reference proxy · robbery noir · 720p", "The Vault — the Antwerp diamond heist"),
];

const FORDLANDIA_EXCLUSION = goldenProofMediaExclusion("documotion-fordlandia-video");
const DOCU_INTEGRITY_HOLD =
  `Integrity hold: ${FORDLANDIA_EXCLUSION.statusReason} It is not shown as Golden evidence. A fresh, attested render and promotion receipt are required before it can return.`;

const MOTION_PROOFS: VideoProof[] = [
  videoProof("motioncraft-hero-video", "motioncraft-hero-image", "reference proxy · hero_title · 720p", "\"Never fully solved\" — depth-parallax hero render"),
  videoProof("motioncraft-stats-video", "motioncraft-stats-image", "reference proxy · data_stats · 720p", "Ten layers · $100M · zero alarms — catalog sample, not a promotion receipt"),
];

const QUIZ_PROOFS: VideoProof[] = [
  contextClipProof("quiz-trivia-video", "quiz-trivia-image", "context-only visual design · mix below production floor", "Timer and answer-card layout is retained for visual context only; a reviewed audible mix is required before it can be Golden reference evidence"),
  contextClipProof("quiz-flag-video", "quiz-flag-image", "context-only visual design · silent mix excluded", "Flag reveal layout is retained for visual context only; a reviewed audible mix is required before it can be Golden reference evidence"),
];

interface TextProof { device: string; channel: string; line: string; note: string }

const SCRIPT_PROOFS: TextProof[] = [
  { device: "reference · cold_open", channel: "The Drawn Past", line: "Frau Troffea steps into a Strasbourg street and begins to twitch. She will not stop for six days.", note: "sample only · no proof receipt" },
  { device: "reference · myth_snap", channel: "Empires at War", line: "The Roman Empire did not fall in a fiery battle. It bled out over two hundred years of self-inflicted wounds.", note: "sample only · no proof receipt" },
];

const META_PROOFS: TextProof[] = [
  { device: "reference · direct", channel: "The Quiet Stoic", line: "Anger is the ultimate form of self-destruction.", note: "sample only · no proof receipt" },
  { device: "reference · contrarian", channel: "Empires at War", line: "Barbarian Hordes Did Not Destroy the Roman Empire", note: "sample only · no proof receipt" },
];

const TOPIC_PROOFS: TextProof[] = [
  { device: "reference · hero", channel: "Antiquity Files", line: "Eric Cline's perfect storm that ended the Bronze Age", note: "sample only · no proof receipt" },
  { device: "reference · hub", channel: "The Quiet Stoa", line: "Detaching from the opinions of others", note: "sample only · no proof receipt" },
];

const ASSEMBLY_PROOFS: TextProof[] = [
  { device: "preset · documentary", channel: "history / doc", line: "slow cuts · chapter cards · crossfade transitions", note: "16:9 · −14 LUFS" },
  { device: "preset · shorts", channel: "vertical shorts", line: "9:16 · frenetic ~4s cuts · no cards · subject reframe", note: "tail 1s" },
  { device: "render parity · title/body", channel: "narrated essay", line: "hard cut · crossfade · dip to black", note: "real FFmpeg renders match the legacy composer byte-for-byte" },
];

const STUDIO_ASSET_PROOFS: TextProof[] = [
  { device: "owner-scoped record", channel: "compatible channel only", line: "camera / motion / prompt / treatment / presentation recipe", note: "treatment binds storyboard, motion, continuity and review locks; reuse requires matching approved evidence" },
  { device: "quality control", channel: "Legacy Comfy control", line: "standard adapter vs IC control", note: "IC controls remain unavailable until exact workflow, guide, source bytes, licence, and benchmark agree" },
];

const CREW_PROOFS: TextProof[] = [
  { device: "preset · documentary", channel: "full crew", line: "director · DP · editor · composer · critic", note: "strict critic · slow cadence" },
  { device: "preset · lofi", channel: "minimal", line: "director · composer only", note: "no editor / critic" },
];

const VOICE_PROOFS: { media: GoldenProofMediaPresentation; device: string; meta: string }[] = [
  { media: referenceMedia("voice-stoic-audio", "audio"), device: "quiet-mentor · 0.95x", meta: "Brian — deep neutral-US" },
  { media: referenceMedia("voice-history-audio", "audio"), device: "narrator · 1.0x", meta: "George — storyteller" },
];

const LORESHORT_PROOFS: VideoProof[] = [
  videoProof("loreshort-smith4k-video", "loreshort-smith4k-image", "reference proxy · premium-lane source · 720p", "The smith forges the ring — proxy does not prove a 4K master"),
];

const NOVITA_PROOFS: VideoProof[] = [
  videoProof("novita-shot001-video", "novita-still001-image", "validation sample · image→i2v · 960×544 · not a promotion receipt", "Single 3.71-second camera-move sample from the Novita render farm — not channel-level production proof"),
];

const LOFI_PROOFS: { media: GoldenProofMediaPresentation; poster?: GoldenProofMediaPresentation; device: string; meta: string }[] = [
  { media: referenceMedia("lofi-beachcafe-image", "image"), device: "scene · beach cafe", meta: "Sunny terrace over a turquoise bay — host + cat, parasol, sailboats" },
];

/* ---- net-new modules (no render proof yet — honest text examples) ---- */

const PLANNER_PROOFS: TextProof[] = [
  { device: "plan-week · pre-built", channel: "next 5 videos", line: "Topic + thumbnail + description staged into the board — generating → ready → used", note: "built before the slot" },
  { device: "scheduled · native", channel: "fixed calendar", line: "A pinned scheduledAt becomes the YouTube native publish date — the channel releases on schedule", note: "scheduler consumes next ready item" },
];

const SHORTS_PROOFS: TextProof[] = [
  { device: "pipeline · EXISTS", channel: "template D · 9:16", line: "<50s script → hook → originality+compliance → 9:16 footage → ~4s cuts + karaoke captions", note: "end-to-end, runs today" },
  { device: "promotion gaps", channel: "reference only", line: "Needs a validated render, verified subject-track reframe, and the longform→Short repurposer enabled", note: "then it can request a promotion receipt" },
];

/* ============================ categories ============================= */

const CATEGORY: Record<string, string> = {
  "channel-planner": "Pre-production", "topic-intel": "Pre-production", "show-bible": "Pre-production", script: "Pre-production", guard: "Pre-production", "chess-replay-private-review": "Pre-production", "children-video-treatment": "Pre-production", "youtube-channel-format-standards": "Pre-production", "youtube-output-format": "Pre-production",
  loreshort: "Video Engines", lofi: "Video Engines", quiz: "Video Engines", cinematic: "Video Engines", documotion: "Video Engines", "speech-tv": "Video Engines", whiteboard: "Video Engines", comic: "Video Engines", shorts: "Video Engines", "videocraft-novita": "Video Engines",
  thumbnail: "Visual", "package-opening-proof": "Visual", visuals: "Visual", "studio-assets": "Visual", motioncraft: "Visual", inserts: "Visual", "imagecraft-novita": "Visual",
  narration: "Audio",
  layer: "Post-production", assemble: "Post-production", metadata: "Post-production", verify: "Post-production", "final-master-story-coverage": "Post-production", ship: "Post-production", "quiz-short-private-release": "Post-production",
};
const CATEGORY_ORDER = ["Pre-production", "Video Engines", "Visual", "Audio", "Post-production"];

function take2<T>(xs: readonly T[]): T[] { return xs.slice(0, 2); }

type ModuleDestination = { href: string; label: string };
type ModuleCover = { src: string; alt: string; status: "reference" | "context" };

const MODULE_DESTINATIONS: Readonly<Record<string, ModuleDestination>> = {
  "novita-render-farm": { href: "/render-engine", label: "Open Render Engine" },
  "imagecraft-novita": { href: "/render-engine", label: "Open Render Engine" },
  "videocraft-novita": { href: "/render-engine", label: "Open Render Engine" },
  lofi: { href: "/lofi", label: "Open Lo-fi references" },
  loreshort: { href: "/loreshort", label: "Open lore references" },
  "studio-assets": { href: "/studio-assets", label: "Open Studio assets" },
  cinematic: { href: "/casefile", label: "Open Casefile desk" },
  "casefile-documentary": { href: "/casefile", label: "Open Casefile desk" },
  "casefile-evidence-shot-map": { href: "/casefile", label: "Open Casefile desk" },
  "editorial-evidence-packet": { href: "/editorial-evidence", label: "Open evidence desk" },
  "source-bound-story-spine": { href: "/editorial-evidence", label: "Open evidence desk" },
  "children-video-treatment": { href: "/children-review", label: "Open children review desk" },
  "topic-intel": { href: "/seo", label: "Open packaging research" },
  metadata: { href: "/seo", label: "Open packaging research" },
};

const MODULES_WITH_PROOF = new Set([
  "channel-planner",
  "topic-intel",
  "show-bible",
  "script",
  "loreshort",
  "novita-render-farm",
  "quiz",
  "cinematic",
  "documotion",
  "speech-tv",
  "shorts",
  "lofi",
  "whiteboard",
  "comic",
  "thumbnail",
  "studio-assets",
  "package-opening-proof",
  "motioncraft",
  "narration",
  "assemble",
  "metadata",
  "final-master-story-coverage",
]);

function moduleCover(moduleKey: string): ModuleCover | undefined {
  const cover = (() => {
    if (moduleKey === "thumbnail") return PROOFS[0];
    if (moduleKey === "cinematic") return CINEMATIC_PROOFS[0];
    if (moduleKey === "loreshort") return LORESHORT_PROOFS[0]?.poster;
    if (moduleKey === "quiz") return QUIZ_PROOFS[0]?.poster;
    if (moduleKey === "motioncraft") return MOTION_PROOFS[0]?.poster;
    if (["novita-render-farm", "imagecraft-novita", "videocraft-novita"].includes(moduleKey)) {
      return NOVITA_PROOFS[0]?.poster;
    }
    if (moduleKey === "lofi") return LOFI_PROOFS[0]?.media;
    if (moduleKey === "whiteboard") return contextMedia("whiteboard-chiquita-image", "image");
    if (moduleKey === "comic") return contextMedia("comic-comic3d-image", "image");
    return undefined;
  })();
  if (!cover) return undefined;
  if ("src" in cover) {
    return { src: cover.src, alt: cover.alt, status: cover.status };
  }
  if (cover.kind === "video" || cover.kind === "audio") return undefined;
  return {
    src: cover.url,
    alt: cover.id,
    status: cover.status,
  };
}

function moduleEvidenceLabel(moduleKey: string): string {
  if (["loreshort", "quiz", "motioncraft", "novita-render-farm", "documotion", "whiteboard", "comic"].includes(moduleKey)) return "Video evidence";
  if (["thumbnail", "lofi", "cinematic"].includes(moduleKey)) return "Visual references";
  if (moduleKey === "narration") return "Voice references";
  if (["package-opening-proof", "final-master-story-coverage"].includes(moduleKey)) return "Evidence flow";
  if (["channel-planner", "topic-intel", "show-bible", "script", "shorts", "studio-assets", "assemble", "metadata"].includes(moduleKey)) return "Working specimens";
  return "Contract & gates";
}

const MODULE_MOTIFS: Readonly<Record<string, ChannelMotionMotif>> = {
  "channel-planner": "compass",
  "topic-intel": "compass",
  "show-bible": "book",
  script: "pen",
  guard: "health",
  verify: "health",
  "editorial-evidence-packet": "casefile",
  "source-bound-story-spine": "book",
  "children-video-treatment": "storybook",
  metadata: "ledger",
  narration: "mind",
  lofi: "lofi",
  "package-opening-proof": "clapper",
  assemble: "clapper",
  "final-master-story-coverage": "casefile",
  ship: "summit",
};

function moduleMotionMotif(moduleKey: string): ChannelMotionMotif {
  if (MODULE_MOTIFS[moduleKey]) return MODULE_MOTIFS[moduleKey];
  if (/voice|speech/.test(moduleKey)) return "mind";
  if (/research|evidence|source/.test(moduleKey)) return "casefile";
  if (/image|visual|thumbnail/.test(moduleKey)) return "lesson";
  if (/pipeline|graph|sequence|render|video|scene|motion|comic|whiteboard|short/.test(moduleKey)) return "clapper";
  if (/asset|layer|insert|caption|overlay/.test(moduleKey)) return "lesson";
  return "lesson";
}

function catalogStatusRank(status: GoldenModule["status"]): number {
  if (status === "reference") return 0;
  if (status === "registered") return 1;
  return 2;
}

/**
 * Golden Pipeline — a compact, clustered render of the GOLDEN_MODULES registry.
 * Each module: a short description, how-it-works bullets, and up to two of its
 * best examples. The engine and this page share one source of truth.
 */
export default function GoldenPipelinePage() {
  const referenceCount = GOLDEN_MODULES.filter((m) => m.status === "reference").length;
  const executableCount = GOLDEN_MODULES.filter(
    (m) => catalogExecutionBinding(m.key).kind === "pipeline-module",
  ).length;
  const receiptCount = Object.keys(GOLDEN_PROMOTION_PROOFS).length;
  const media = goldenProofMediaInventorySummary();
  const mediaSuccessorQueue = goldenProofMediaSuccessorQueue();
  const admissions = FAMILY_KEYS.map((family) => certifiedFamilyAdmission(family));
  const automaticAdmissions = admissions.filter((admission) => admission.mode === "automatic");
  const supervisedAdmissions = admissions.filter((admission) => admission.mode === "supervised");
  const blockedAdmissions = admissions.filter((admission) => admission.mode === "blocked");
  const notPresentableMedia = media.historical + media.quarantined + media.duplicate;
  return (
    <main className={styles.page}>
      <header className={styles.catalogHeader}>
        <div className={styles.catalogTitle}>
          <h1>Golden modules</h1>
        </div>
        <div className={styles.catalogStats} aria-label="Golden catalog summary">
          <HeroMetric label="Catalog" value={GOLDEN_MODULES.length} note="modules" />
          <HeroMetric label="Runnable" value={executableCount} note="bound" />
          <HeroMetric label="Reference" value={referenceCount} note="candidates" />
          <HeroMetric label="Promoted" value={receiptCount} note="proofs" />
        </div>
      </header>
      <div className={styles.chapters}>
      {CATEGORY_ORDER.map((cat, categoryIndex) => {
        const mods = GOLDEN_MODULES
          .filter((m) => (CATEGORY[m.key] ?? "Post-production") === cat)
          .sort((a, b) => catalogStatusRank(a.status) - catalogStatusRank(b.status));
        if (!mods.length) return null;
        const references = mods.filter((m) => m.status === "reference").length;
        return (
          <details
            key={cat}
            className={styles.chapter}
            aria-label={`${cat} Golden modules`}
            open={categoryIndex === 0}
          >
            <summary className={styles.chapterSummary}>
              <span className={styles.chapterIndex}>{String(categoryIndex + 1).padStart(2, "0")}</span>
              <span className={styles.chapterCopy}>
                <span role="heading" aria-level={2}>{cat}</span>
              </span>
              <span className={styles.chapterMeter} aria-hidden="true">
                <i style={{ width: `${Math.max(8, Math.round((references / mods.length) * 100))}%` }} />
              </span>
              <span className={styles.chapterCount}>{mods.length} modules · {references} references</span>
              <span className={styles.chapterToggle} aria-hidden="true">+</span>
            </summary>
            <div className={styles.chapterBody}>
              <div className={styles.moduleGrid}>
                {mods.map((m) => <ModuleCard key={m.key} module={m} />)}
              </div>
            </div>
          </details>
        );
      })}
      </div>
      <div className={styles.assuranceFooter}>
        <GoldenTruthOverview
          automatic={automaticAdmissions}
          supervised={supervisedAdmissions}
          blocked={blockedAdmissions}
          promotionProofCount={receiptCount}
          referenceMediaCount={media.reference}
          contextMediaCount={media.context}
          excludedMediaCount={notPresentableMedia}
          mediaSuccessorQueue={mediaSuccessorQueue}
        />
        <MinimumVideoFoundationOverview />
      </div>
    </main>
  );
}

function HeroMetric({ label, value, note }: { label: string; value: number; note: string }) {
  return (
    <div className={styles.heroMetric}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  );
}

type FamilyAdmission = ReturnType<typeof certifiedFamilyAdmission>;

function GoldenTruthOverview({
  automatic,
  supervised,
  blocked,
  promotionProofCount,
  referenceMediaCount,
  contextMediaCount,
  excludedMediaCount,
  mediaSuccessorQueue,
}: {
  automatic: readonly FamilyAdmission[];
  supervised: readonly FamilyAdmission[];
  blocked: readonly FamilyAdmission[];
  promotionProofCount: number;
  referenceMediaCount: number;
  contextMediaCount: number;
  excludedMediaCount: number;
  mediaSuccessorQueue: readonly GoldenProofMediaSuccessorRequirement[];
}) {
  return (
    <details aria-label="Golden evidence and channel admission truth" className={styles.truthDesk}>
      <summary className={styles.truthSummary}>
        <span className={styles.truthMark} aria-hidden="true">✓</span>
        <div>
          <small>Catalog truth</small>
          <strong>Evidence & admission</strong>
        </div>
        <span className={styles.truthPills}>
          <b>{automatic.length} automatic</b>
          <b>{supervised.length} supervised</b>
          <b>{blocked.length} blocked</b>
        </span>
        <i aria-hidden="true">+</i>
      </summary>

      <div className={styles.truthBody}>
        <div className={styles.truthLead}>
          <strong>{promotionProofCount === 0 ? "No Golden promotions recorded" : `${promotionProofCount} promotion proof${promotionProofCount === 1 ? "" : "s"} recorded`}</strong>
          <span>Proof, references, and admission are tracked separately.</span>
        </div>

        <div className={styles.truthMetrics}>
          <TruthMetric label="Promotion proofs" value={promotionProofCount} note="Required for Golden status" tone="warning" />
          <TruthMetric label="Reference media" value={referenceMediaCount} note="Inspectable candidates" tone="gold" />
          <TruthMetric label="Context only" value={contextMediaCount} note="Limited-use references" tone="neutral" />
          <TruthMetric label="Excluded" value={excludedMediaCount} note="Quarantined or duplicate" tone="neutral" />
        </div>

        <GoldenMediaSuccessorQueue items={mediaSuccessorQueue} />

        <div className={styles.admissionDesk}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.label}>Live catalog evaluation</span>
            <h3>Creator channel admission</h3>
          </div>
          <small>Certified family policy · not a route receipt</small>
        </div>
        <div className={styles.admissionGrid}>
          <AdmissionGroup mode="automatic" title="Automatic" admissions={automatic} />
          <AdmissionGroup mode="supervised" title="Supervised / private" admissions={supervised} />
          <AdmissionGroup mode="blocked" title="Blocked" admissions={blocked} />
        </div>
        <div className={styles.qualificationWrap}>
          <ProductionRouteQualificationCard
            unavailableMessage="No persisted per-channel qualification receipt is connected to the Golden catalog. The family-admission groups above are live catalog policy, not a live route qualification."
          />
        </div>
        </div>
      </div>
    </details>
  );
}

function GoldenMediaSuccessorQueue({ items }: { items: readonly GoldenProofMediaSuccessorRequirement[] }) {
  return (
    <details className={styles.successorQueue}>
      <summary className={styles.successorSummary}>
        <span className={styles.queueSymbol} aria-hidden="true">↻</span>
        <span>
          <strong>Legacy video successor queue</strong>
          <small>CATALOG AUDIT · NO YOUTUBE REPLACEMENT ACTION</small>
        </span>
        <b>{items.length}</b>
        <span className={styles.queueToggle} aria-hidden="true">+</span>
      </summary>
      <div className={styles.successorBody}>
        <p>Legacy samples stay archived until a reviewed successor is ready.</p>
        <div className={styles.successorGrid}>
          {items.map((item) => (
            <article key={item.id} data-status={item.status}>
              <span className={styles.queueStatus}>
                {item.status.toUpperCase()} · {item.family}
              </span>
              <strong>{item.id}</strong>
              <span>{item.reason}</span>
              <span>{item.requiredOutcome}</span>
              <small>SHA-256 {item.sha256.slice(0, 12)}</small>
            </article>
          ))}
        </div>
      </div>
    </details>
  );
}

/**
 * This is intentionally sourced from the exact engine registry that designers
 * and runtime admission validate. Golden modules can extend this baseline, but
 * they can never substitute for it.
 */
function MinimumVideoFoundationOverview() {
  return (
    <details
      aria-label="Universal video foundation"
      className={styles.foundation}
    >
      <summary className={styles.foundationSummary}>
        <span className={styles.foundationMark} aria-hidden="true">08</span>
        <span className={styles.foundationCopy}>
          <small>Universal video foundation · engine-enforced</small>
          <strong>Universal video foundation</strong>
        </span>
        <b>{MINIMUM_VIDEO_FOUNDATION_TEMPLATE.length} NON-NEGOTIABLE STAGES</b>
        <span className={styles.foundationToggle} aria-hidden="true">+</span>
      </summary>
      <div className={styles.foundationBody}>
        <p>Every format keeps this production core; its craft layers on top.</p>
        <ol>
          {MINIMUM_VIDEO_FOUNDATION_TEMPLATE.map((stage, index) => (
            <li key={stage.key}>
              <span aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>
                <strong>{stage.title}</strong>
                <small>{stage.requirement}</small>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </details>
  );
}

function TruthMetric({
  label,
  value,
  note,
  tone,
}: {
  label: string;
  value: number;
  note: string;
  tone: "gold" | "warning" | "neutral";
}) {
  return (
    <div className={styles.truthMetric} data-tone={tone}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  );
}

function AdmissionGroup({
  mode,
  title,
  admissions,
}: {
  mode: FamilyAdmission["mode"];
  title: string;
  admissions: readonly FamilyAdmission[];
}) {
  const emptyMessage = mode === "supervised" ? "No private-review family is registered." : mode === "blocked" ? "No families are blocked." : "No automatic family is admitted.";
  return (
    <details className={styles.admissionGroup} data-mode={mode}>
      <summary className={styles.admissionHead}>
        <span>{title}</span>
        <strong>{admissions.length}</strong>
        <i aria-hidden="true">+</i>
      </summary>
      <div className={styles.admissionBody}>
        {admissions.length === 0 ? (
          <span className={styles.emptyAdmission}>{emptyMessage}</span>
        ) : (
          <div className={styles.admissionList}>
            {admissions.map((admission) => {
              const family = FAMILIES[admission.family];
              const detail = mode === "automatic"
                ? `${admission.routeKeys.length} certified route${admission.routeKeys.length === 1 ? "" : "s"}`
                : mode === "supervised"
                  ? admission.reviewScope === "private_human_child_editor_review_only"
                    ? "Private child-editor review only"
                    : "Private human review only"
                  : admission.blockers[0] ?? "Automatic admission is not registered.";
              return (
                <div key={admission.family} title={detail}>
                  <span>{family.label}</span>
                  <small>{detail}</small>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </details>
  );
}

/* ----------------------------- module card ----------------------------- */

function ModuleCard({ module: m }: { module: GoldenModule }) {
  const pitch = moduleSalesPitch(m);
  const isReference = m.status === "reference";
  const isRegistered = m.status === "registered";
  const execution = catalogExecutionBinding(m.key);
  const availability = catalogExecutionAvailability(execution);
  const promotionProof = GOLDEN_PROMOTION_PROOFS[m.key];
  const executionIsWarning = execution.kind === "catalog-only" || execution.kind === "registered-private-release";
  const destination = MODULE_DESTINATIONS[m.key];
  const cover = moduleCover(m.key);
  const binding = execution.kind === "pipeline-module"
    ? `${execution.executableIds.length} production step${execution.executableIds.length === 1 ? "" : "s"}`
    : execution.kind === "registered-private-release"
      ? "Private-release control"
      : execution.kind === "external-task"
        ? "Connected production task"
        : "Reference card only";
  const bindingDetail = execution.kind === "catalog-only"
    ? "No compiler binding"
    : execution.executableIds.join(" · ");
  const contract = moduleContractSurface(execution.executableIds);
  return (
    <details
      className={styles.moduleCard}
      data-reference={isReference}
      data-module-key={m.key}
      data-category={CATEGORY[m.key] ?? "Post-production"}
    >
      <summary className={styles.moduleSummary}>
        <span className={styles.moduleVisual} data-has-cover={cover ? "true" : "false"}>
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element -- manifest-resolved card cover
            <img src={cover.src} alt="" loading="lazy" />
          ) : (
            <NicheMotionGlyph motif={moduleMotionMotif(m.key)} className={styles.moduleGlyph} />
          )}
          {cover?.status === "context" ? <small>Context</small> : null}
        </span>
        <span className={styles.moduleSummaryCopy}>
          <small>{m.stage}</small>
          <span role="heading" aria-level={3}>{pitch.title}</span>
          <strong className={styles.modulePromise}>{pitch.promise}</strong>
          <ul className={styles.modulePowerPoints}>
            {pitch.bullets.map((point) => <li key={point}>{point}</li>)}
          </ul>
        </span>
        <span className={styles.moduleSummaryMeta}>
          {isReference
            ? <span className={styles.moduleStatus} data-tone="reference">REFERENCE</span>
            : isRegistered
              ? <span className={styles.moduleStatus} data-tone="registered">REGISTERED</span>
              : <span className={styles.moduleStatus} data-tone="active">ACTIVE</span>}
          <small>{moduleEvidenceLabel(m.key)}</small>
        </span>
        <span className={styles.moduleToggle} aria-hidden="true">+</span>
      </summary>

      <div className={styles.moduleBody}>
        <div className={styles.moduleToolbar}>
          <span className={styles.moduleProtection}>
            <span className={styles.moduleProtectionMark} aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false">
                <path d="M12 2.8 19 5.6v5.7c0 4.4-2.7 7.9-7 9.9-4.3-2-7-5.5-7-9.9V5.6L12 2.8Z" />
                <path d="m9.1 11.8 2 2 4-4.2" />
              </svg>
            </span>
            <span className={styles.moduleProtectionCopy}>
              <strong>Owner protection</strong>
              <small>Locks AI edits until you unlock it</small>
            </span>
            {/* Every catalog module is lockable and starts unlocked; the key IS the lock id. */}
            <OwnerLockBadge kind="module" moduleId={m.key} label={m.title} size="md" />
          </span>
          {destination ? <Link href={destination.href}>{destination.label}<span aria-hidden="true">↗</span></Link> : null}
        </div>
        {contract ? <ModuleContract contract={contract} /> : null}
        {m.channelFormats?.length ? (
          <section className={styles.moduleEvidence} aria-label="YouTube channel content standards">
            <header><span>Content standards</span><small>Category, editorial identity, and quality rules</small></header>
            <div className={styles.moduleGrid}>
              {m.channelFormats.map(({ family, standard }) => (
                <article key={family}>
                  <h4>{family.replaceAll("_", " ")}</h4>
                  <p><strong>Audience and outcome:</strong> {standard.audienceOutcome}</p>
                  <p><strong>Output:</strong> Aspect ratio and duration are selected separately by the pipeline output-format module.</p>
                  <p><strong>Pacing:</strong> {standard.pacing}</p>
                  <p><strong>Captions and overlays:</strong> {standard.captionsAndOverlays}</p>
                  <p><strong>Recurring identity:</strong> {standard.recurringCharacters}</p>
                  <p><strong>Music:</strong> {standard.music}</p>
                  <p><strong>Unacceptable:</strong> {standard.unacceptable.join("; ")}</p>
                  <p><strong>Provisional references:</strong> {standard.goldenReferences.map((reference, index) => (
                    <span key={reference.url}>{index ? ", " : ""}<a href={reference.url} target="_blank" rel="noreferrer">{reference.name}</a></span>
                  ))}</p>
                </article>
              ))}
            </div>
          </section>
        ) : null}
        <div className={styles.moduleFacts}>
          <div data-warning={executionIsWarning}>
            <small>Runtime binding</small>
            <strong title={bindingDetail}>{binding}</strong>
          </div>
          <div data-state={availability.state} title={availability.detail}>
            <small>Availability</small>
            <strong>{availability.label}</strong>
          </div>
          <div data-proof={promotionProof ? "true" : "false"}>
            <small>Promotion</small>
            <strong>{promotionProof ? `Recorded ${promotionProof.verifiedAt}` : "Not promoted"}</strong>
          </div>
        </div>
        {MODULES_WITH_PROOF.has(m.key) ? (
          <section className={styles.moduleEvidence} aria-label={`${m.title} evidence`}>
            <header><span>Evidence</span><small>{moduleEvidenceLabel(m.key)}</small></header>
            <ProofStrip moduleKey={m.key} />
          </section>
        ) : null}
      </div>
    </details>
  );
}

function ModuleContract({ contract }: { contract: ModuleContractSurface }) {
  const requiredInputs = contract.requiredInputs.map((key) => `required · ${key}`);
  const optionalInputs = contract.optionalInputs.map((key) => `optional · ${key}`);
  const outputs = [...contract.outputs, ...contract.optionalOutputs.map((key) => `optional · ${key}`)];
  const handoffs = contract.requiredDownstreamCapabilities;
  const handoffArtifacts = contract.requiredDownstreamConsumes;
  const handoffContracts = contract.downstreamContracts;
  const missing = contract.missingExecutableIds;
  return (
    <section className={styles.moduleContract} aria-label="Executable module contract">
      <header>
        <span>Module ABI</span>
        <small>{contract.executableIds.join(" · ")}</small>
      </header>
      <div className={styles.contractGrid}>
        <ContractLane label="Takes" values={[...requiredInputs, ...optionalInputs]} tone="input" empty="No declared artifact inputs" />
        <ContractLane label="Returns" values={[...outputs, ...contract.capabilities]} tone="output" empty="No declared output" />
        <ContractLane
          label="Hands off"
          values={handoffs.map((capability) =>
            handoffArtifacts[capability]
              ? `${capability} ← ${handoffArtifacts[capability]}${handoffContracts[capability] ? ` · ${handoffContracts[capability].type} ${handoffContracts[capability].version} · ${handoffContracts[capability].persist}` : ""}`
              : capability,
          )}
          tone="handoff"
          empty="No specialist handoff required"
        />
      </div>
      {contract.requiredCapabilities.length ? (
        <p className={styles.contractRequirement}>Requires upstream: {contract.requiredCapabilities.join(" · ")}</p>
      ) : null}
      {missing.length ? (
        <p className={styles.contractWarning}>Unregistered executable: {missing.join(" · ")}</p>
      ) : null}
    </section>
  );
}

function ContractLane({
  label,
  values,
  tone,
  empty,
}: {
  label: string;
  values: readonly string[];
  tone: "input" | "output" | "handoff";
  empty: string;
}) {
  const deduped = [...new Set(values)];
  return (
    <div className={styles.contractLane}>
      <small>{label}</small>
      <div className={styles.contractChips} data-tone={tone}>
        {deduped.length
          ? deduped.map((value) => <span key={value}>{value}</span>)
          : <em>{empty}</em>}
      </div>
    </div>
  );
}

/* ----------------------------- proof strips ---------------------------- */

function textStrip(items: TextProof[]) {
  return (
    <div className={styles.proofStrip}>
      {take2(items).map((p, i) => (
        <div key={i} className={styles.proofCard}>
          <span className={styles.proofDevice}>{p.device}</span>
          <span className={styles.proofLine}>{p.line}</span>
          <span className={styles.proofMeta}>{p.channel} · {p.note}</span>
        </div>
      ))}
    </div>
  );
}

function MediaArtifactLabel({ media }: { media: GoldenProofMediaPresentation }) {
  const label = media.status === "context" ? "CONTEXT ONLY" : "MANIFEST REFERENCE";
  return (
    <span className={styles.artifactLabel} data-context={media.status === "context"}>
      {label} · {media.id} · SHA-256 {media.sha256.slice(0, 12)}…
    </span>
  );
}

function videoStrip(items: readonly VideoProof[]) {
  return (
    <div className={styles.proofStrip}>
      {take2(items).map((p) => (
        <div key={p.media.id} className={styles.proofCard}>
          <span className={styles.proofDevice}>{p.device}</span>
          { }
          <video controls preload="none" poster={p.poster?.url} src={p.media.url} className={styles.proofMedia} />
          <MediaArtifactLabel media={p.media} />
          <span className={styles.proofMeta}>{p.meta}</span>
        </div>
      ))}
    </div>
  );
}

function PackageOpeningEvidenceStrip() {
  const stages = [
    {
      label: "01 · PACKAGE",
      title: "Plan sealed",
      detail: "Title · cover brief · topic · route · declared opening anchor",
    },
    {
      label: "02 · COVER",
      title: "Bytes locked",
      detail: "Cover request carries the plan fingerprint; retry verification re-hashes the uploaded image",
    },
    {
      label: "03 · OPENING",
      title: "Master witnessed",
      detail: "Final master + retained opening review frame bind to the same plan",
    },
  ];
  return (
    <div aria-label="Structural package-to-opening evidence flow; not semantic equivalence proof" className={styles.proofFlow}>
      {stages.map((stage, index) => (
        <div key={stage.label} className={styles.flowStage}>
          <span className={styles.proofDevice}>{stage.label}</span>
          <div>
            <span aria-hidden="true">{index + 1}</span>
            <strong>{stage.title}</strong>
          </div>
          <span className={styles.proofLine}>{stage.detail}</span>
          <span className={styles.proofMeta}>{index === 2 ? "STRUCTURAL WITNESS · NOT A SEMANTIC JUDGE" : "CONTENT-ADDRESSED RECEIPT"}</span>
        </div>
      ))}
    </div>
  );
}

function NarratedStoryCoverageStrip() {
  const stages = [
    {
      label: "01 · PLAN",
      title: "Story Spine",
      detail: "Validated beats, sentences, timing and planned shot lineage",
      note: "PLAN PROVENANCE",
    },
    {
      label: "02 · MASTER",
      title: "Every word",
      detail: "Timestamped final-master narration audit bound to the reviewed video",
      note: "MASTER-BOUND AUDIT",
    },
    {
      label: "03 · COVERAGE",
      title: "85% / 95% floors",
      detail: "Each beat calibrated; duration-weighted story delivery must clear the total floor",
      note: "NARRATION-SEMANTIC ONLY",
    },
    {
      label: "04 · RELEASE",
      title: "Retry-safe sidecar",
      detail: "Content-addressed audit retained and revalidated with the release certificate",
      note: "NOT VISUAL-SHOT PROOF",
    },
  ];
  return (
    <div aria-label="Final-master narrated-story coverage evidence flow; not visual shot-realization proof" className={styles.proofFlow}>
      {stages.map((stage, index) => (
        <div key={stage.label} className={styles.flowStage}>
          <span className={styles.proofDevice}>{stage.label}</span>
          <div>
            <span aria-hidden="true">{index + 1}</span>
            <strong>{stage.title}</strong>
          </div>
          <span className={styles.proofLine}>{stage.detail}</span>
          <span className={styles.proofMeta}>{stage.note}</span>
        </div>
      ))}
    </div>
  );
}

function ProofStrip({ moduleKey }: { moduleKey: string }) {
  switch (moduleKey) {
    // pre-production
    case "channel-planner": return textStrip(PLANNER_PROOFS);
    case "topic-intel": return textStrip(TOPIC_PROOFS);
    case "show-bible": return textStrip(CREW_PROOFS);
    case "script": return textStrip(SCRIPT_PROOFS);
    // video engines
    case "loreshort": return videoStrip(LORESHORT_PROOFS);
    case "novita-render-farm": return videoStrip(NOVITA_PROOFS);
    case "quiz": return videoStrip(QUIZ_PROOFS);
    case "cinematic": return (
      <>
        <p role="status" className={styles.holdLabel}>
          CONTEXT ONLY · NOT GOLDEN EVIDENCE
        </p>
        <GoldenImages images={take2(CINEMATIC_PROOFS)} />
        <p role="status" className={styles.holdCopy}>
          {CINEMATIC_IDENTITY_HOLD}
        </p>
      </>
    );
    case "documotion":
      return (
        <>
          {videoStrip(DOCU_PROOFS)}
          <p role="status" className={styles.holdCopy}>
            {DOCU_INTEGRITY_HOLD}
          </p>
        </>
      );
    case "speech-tv":
      return textStrip([
        {
          device: "historical source excluded",
          channel: "Speech / archival",
          line: "No current Golden video proof",
          note: "Retained archival-footage sample has no rights-bound release receipt; a current speech lane requires independently licensed source media and final-master evidence.",
        },
      ]);
    case "shorts": return textStrip(SHORTS_PROOFS);
    case "lofi":
      return (
        <div className={styles.proofStrip}>
          {take2(LOFI_PROOFS).map((p) => (
            <div key={p.media.id} className={styles.proofCard}>
              <span className={styles.proofDevice}>{p.device}</span>
              {p.media.kind === "video" ? (

                <video controls preload="none" poster={p.poster?.url} src={p.media.url} className={styles.proofMedia} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- static proof still
                <img src={p.media.url} alt={p.meta} className={styles.proofMedia} />
              )}
              <MediaArtifactLabel media={p.media} />
              <span className={styles.proofMeta}>{p.meta}</span>
            </div>
          ))}
        </div>
      );
    case "whiteboard": {
      const clip = referenceMedia("whiteboard-chiquita-video", "video");
      const poster = contextMedia("whiteboard-chiquita-image", "image");
      return (
        <div className={styles.proofStrip}>
          <div className={`${styles.proofCard} ${styles.proofCardWide}`}>
            <span className={styles.proofDevice}>reference proxy · drawn cinema · 720p</span>
            { }
            <video controls preload="none" poster={poster.url} src={clip.url} className={styles.proofMedia} />
            <MediaArtifactLabel media={clip} />
            <span className={styles.proofMeta}>Chiquita and the Banana Republic — every beat drawn in time with the voice</span>
          </div>
        </div>
      );
    }
    case "comic": {
      const clip = contextMedia("comic-comic3d-video", "video");
      const poster = contextMedia("comic-comic3d-image", "image");
      return (
        <div className={styles.proofStrip}>
          <div className={`${styles.proofCard} ${styles.proofCardWide}`}>
            <span className={`${styles.proofDevice} ${styles.warningText}`}>context-only · retained 3D drawn comic · 1080p</span>
            { }
            <video controls preload="none" poster={poster.url} src={clip.url} className={styles.proofMedia} />
            <MediaArtifactLabel media={clip} />
            <span className={`${styles.proofMeta} ${styles.warningText}`}>Legacy sample retained for craft context only: its blank opening disqualifies it as Golden proof until a fresh reviewed master replaces it.</span>
          </div>
        </div>
      );
    }
    // visual
    case "thumbnail": return <GoldenImages images={take2(PROOFS)} />;
    case "studio-assets": return textStrip(STUDIO_ASSET_PROOFS);
    case "package-opening-proof": return <PackageOpeningEvidenceStrip />;
    case "motioncraft": return videoStrip(MOTION_PROOFS);
    // audio
    case "narration":
      return (
        <div className={styles.proofStrip}>
          {take2(VOICE_PROOFS).map((p) => (
            <div key={p.media.id} className={styles.proofCard}>
              <span className={styles.proofDevice}>{p.device}</span>
              { }
              <audio controls preload="none" src={p.media.url} className={styles.proofAudio} />
              <MediaArtifactLabel media={p.media} />
              <span className={styles.proofMeta}>{p.meta}</span>
            </div>
          ))}
        </div>
      );
    // post-production
    case "assemble": return textStrip(ASSEMBLY_PROOFS);
    case "metadata": return textStrip(META_PROOFS);
    case "final-master-story-coverage": return <NarratedStoryCoverageStrip />;
    default: return null;
  }
}
