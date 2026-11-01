import type { Block } from "@/engine/types";
import { buildChannelVideoIdentityContract } from "@/engine/channelFormatStandards";
import type { FamilyKey } from "@/engine/families";

const FAMILIES: readonly FamilyKey[] = [
  "narrated_stock", "cinematic", "music_loop", "sleep", "shorts", "documentary_collage_short",
  "whiteboard", "comic", "loreshort", "quizyear", "illustrated_explainer", "children_learning",
];

/** Runs at the head of every auto-designed pipeline and freezes its identity contract. */
export const channelFormatIdentity: Block = {
  id: "channel_format_identity",
  consumes: [],
  produces: ["channelFormatIdentity"],
  run: async (ctx) => {
    const family = ctx.params.family;
    if (typeof family !== "string" || !FAMILIES.includes(family as FamilyKey)) {
      throw new Error("channel_format_identity requires a registered YouTube channel format");
    }
    return {
      channelFormatIdentity: buildChannelVideoIdentityContract({
        family: family as FamilyKey,
        channelName: String(ctx.params.channelName ?? ctx.channelId),
        visualIdentity: typeof ctx.params.visualIdentity === "string" ? ctx.params.visualIdentity : undefined,
        narratorIdentity: typeof ctx.params.narratorIdentity === "string" ? ctx.params.narratorIdentity : undefined,
        recurringCharacterIds: Array.isArray(ctx.params.recurringCharacterIds)
          ? ctx.params.recurringCharacterIds.filter((id): id is string => typeof id === "string")
          : undefined,
      }),
    };
  },
};
