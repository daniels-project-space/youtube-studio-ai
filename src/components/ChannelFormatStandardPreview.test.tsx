import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ChannelFormatStandardPreview } from "./ChannelFormatStandardPreview";
import { YOUTUBE_CHANNEL_FORMAT_STANDARDS } from "@/engine/channelFormatStandards";
import { FAMILIES, FAMILY_KEYS } from "@/engine/families";

const classNames = {
  formatStandard: "formatStandard",
  formatStandardBody: "formatStandardBody",
  formatStandardModules: "formatStandardModules",
  formatStandardReferences: "formatStandardReferences",
};

function escapeHtml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("\u0027", "&#x27;");
}

test("the creator preview exposes the canonical standard for every selectable family", () => {
  for (const family of FAMILY_KEYS) {
    const standard = YOUTUBE_CHANNEL_FORMAT_STANDARDS[family];
    const markup = renderToStaticMarkup(createElement(ChannelFormatStandardPreview, { family, modulePath: null, classNames }));
    assert.match(markup, new RegExp(`data-family="${family}"`));
    assert.ok(markup.includes(escapeHtml(`${FAMILIES[family].label} standard`)), `${family} name`);
    assert.ok(markup.includes(escapeHtml(standard.audienceOutcome)), `${family} audience`);
    assert.ok(markup.includes(escapeHtml(standard.pacing)), `${family} pacing`);
    assert.ok(markup.includes(escapeHtml(standard.captionsAndOverlays)), `${family} captions`);
    assert.ok(markup.includes(escapeHtml(standard.recurringCharacters)), `${family} identity`);
    assert.ok(markup.includes(escapeHtml(standard.music)), `${family} music`);
    for (const reference of standard.goldenReferences) assert.ok(markup.includes(reference.name));
  }
});

test("the creator preview renders the ordered module path returned by its server preview", () => {
  const markup = renderToStaticMarkup(createElement(ChannelFormatStandardPreview, {
    family: "shorts",
    modulePath: ["script_gen", "hook_craft", "narration_tts", "timeline_assemble"],
    classNames,
  }));
  const first = markup.indexOf("script gen");
  const second = markup.indexOf("hook craft");
  const third = markup.indexOf("narration tts");
  const fourth = markup.indexOf("timeline assemble");
  assert.ok(first >= 0 && second > first && third > second && fourth > third);
  assert.ok(markup.includes("Selected module path"));
});
