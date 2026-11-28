import type { Block } from "@/engine/types";
import {
  buildChannelVideoIdentityContract,
  type YoutubeContentSubcategoryId,
} from "@/engine/channelFormatStandards";
import type { FamilyKey } from "@/engine/families";
import { parseFrozenChannelProfile } from "@/engine/channelProfile";

const FAMILIES: readonly FamilyKey[] = [
  "narrated_stock", "cinematic", "music_loop", "sleep", "shorts", "documentary_collage_short",
  "whiteboard", "comic", "loreshort", "quizyear", "illustrated_explainer", "children_learning",
];

/** Runs at the head of every auto-designed pipeline and freezes its identity contract. */
export const channelFormatIdentity: Block = {
  id: "channel_format_identity",
  consumes: ["channelOutputFormat"],
  produces: ["channelFormatIdentity"],
  run: async (ctx) => {
    const family = ctx.params.family;
    if (typeof family !== "string" || !FAMILIES.includes(family as FamilyKey)) {
      throw new Error("channel_format_identity requires a registered YouTube channel format");
    }
    const profile = parseFrozenChannelProfile(ctx.store["channelProfile"]);
    const channelIdentity = profile?.identity;
    const styleDNA = profile?.styleDNA;
    const visualIdentityFromProfile = [
      channelIdentity?.creativeBrief?.positioning ? `positioning: ${channelIdentity.creativeBrief.positioning}` : "",
      channelIdentity?.creativeBrief?.vibe ? `vibe: ${channelIdentity.creativeBrief.vibe}` : "",
      channelIdentity?.creativeBrief?.iconicMotif ? `iconic motif: ${channelIdentity.creativeBrief.iconicMotif}` : "",
      channelIdentity?.styleGrammar ? `style grammar: ${channelIdentity.styleGrammar}` : "",
      styleDNA?.recurringSubject ? `recurring subject: ${styleDNA.recurringSubject}` : "",
      styleDNA?.setting ? `recurring setting: ${styleDNA.setting}` : "",
      styleDNA?.palette?.length ? `palette: ${styleDNA.palette.join(", ")}` : "",
      styleDNA?.composition ? `composition: ${styleDNA.composition}` : "",
      styleDNA?.colorGrade ? `color grade: ${styleDNA.colorGrade}` : "",
      styleDNA?.motifs?.length ? `motifs: ${styleDNA.motifs.join(", ")}` : "",
      styleDNA?.variationAxes?.length ? `allowed variations: ${styleDNA.variationAxes.join(", ")}` : "",
      styleDNA?.motionDiscipline ? `motion: ${styleDNA.motionDiscipline}` : "",
    ].filter(Boolean).join("; ").slice(0, 1200);
    const visualIdentity = typeof ctx.params.visualIdentity === "string"
      ? ctx.params.visualIdentity
      : visualIdentityFromProfile || undefined;
    const narratorIdentity = typeof ctx.params.narratorIdentity === "string"
      ? ctx.params.narratorIdentity
      : channelIdentity?.voiceId
        ? `Use the channel's established voice ID ${channelIdentity.voiceId}; do not substitute a new narrator voice.`
        : channelIdentity?.persona
          ? `Use the established channel persona: ${channelIdentity.persona}`
          : undefined;
    const outputFormat = ctx.store["channelOutputFormat"];
    if (!outputFormat || typeof outputFormat !== "object" || Array.isArray(outputFormat)) {
      throw new Error("channel_format_identity requires the preceding independent output-format contract");
    }
    return {
      channelFormatIdentity: buildChannelVideoIdentityContract({
        family: family as FamilyKey,
        ...(typeof ctx.params.contentStandardId === "string"
          ? { contentStandardId: ctx.params.contentStandardId as YoutubeContentSubcategoryId }
          : {}),
        channelName: String(ctx.params.channelName ?? profile?.name ?? ctx.store["channelName"] ?? ctx.channelId),
        visualIdentity,
        narratorIdentity,
        recurringCharacterIds: Array.isArray(ctx.params.recurringCharacterIds)
          ? ctx.params.recurringCharacterIds.filter((id): id is string => typeof id === "string")
          : undefined,
        outputFormat: outputFormat as Record<string, unknown>,
      }),
    };
  },
};
