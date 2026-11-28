import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ChannelFormatStandardPreview } from "./ChannelFormatStandardPreview";
import { YOUTUBE_CHANNEL_FORMAT_STANDARDS } from "@/engine/channelFormatStandards";
import { YOUTUBE_OUTPUT_FORMATS } from "@/engine/channelOutputFormat";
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
    const markup = renderToStaticMarkup(createElement(ChannelFormatStandardPreview, {
      family,
      outputFormatId: "long_landscape",
      targetSeconds: 300,
      modulePath: null,
      classNames,
    }));
    assert.match(markup, new RegExp(`data-family="${family}"`));
    assert.ok(markup.includes(escapeHtml(`${FAMILIES[family].label} content standard`)), `${family} name`);
    assert.ok(markup.includes(escapeHtml(standard.taxonomy.categoryLabel)), `${family} category`);
    assert.ok(markup.includes(escapeHtml(standard.taxonomy.subcategoryLabel)), `${family} subcategory`);
    assert.ok(markup.includes(escapeHtml(standard.taxonomy.relevantInputs.join(" · "))), `${family} relevant inputs`);
    assert.ok(markup.includes(escapeHtml(standard.audienceOutcome)), `${family} audience`);
    assert.ok(markup.includes(escapeHtml(standard.pacing)), `${family} pacing`);
    assert.ok(markup.includes(escapeHtml(standard.captionsAndOverlays)), `${family} captions`);
    assert.ok(markup.includes(escapeHtml(standard.recurringCharacters)), `${family} identity`);
    assert.ok(markup.includes(escapeHtml(standard.music)), `${family} music`);
    assert.ok(markup.includes("Pipeline output"), `${family} independent output profile`);
    assert.ok(markup.includes("Output-format references · broad structure only"), `${family} output-format benchmark section`);
    for (const reference of YOUTUBE_OUTPUT_FORMATS.long_landscape.benchmarkReferences) {
      assert.ok(markup.includes(reference.name), `${family} output benchmark ${reference.name}`);
    }
    assert.ok(markup.includes("16:9"), `${family} output aspect`);
    for (const reference of standard.goldenReferences) assert.ok(markup.includes(reference.name));
  }
});

test("the creator preview renders the ordered module path returned by its server preview", () => {
  const markup = renderToStaticMarkup(createElement(ChannelFormatStandardPreview, {
    family: "shorts",
    outputFormatId: "short_vertical",
    targetSeconds: 50,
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

test("content subcategory and its successful-channel references can differ from the renderer family", () => {
  const crime = YOUTUBE_CHANNEL_FORMAT_STANDARDS.documentary_collage_short;
  const markup = renderToStaticMarkup(createElement(ChannelFormatStandardPreview, {
    family: "illustrated_explainer",
    contentStandardId: "crime_investigation",
    outputFormatId: "long_landscape",
    targetSeconds: 300,
    modulePath: ["scene_compiler", "qa_visual"],
    classNames,
  }));
  assert.match(markup, /Crime &amp; investigation standard · .* renderer/);
  const contentStart = markup.indexOf("Content references · broad creative comparison");
  const outputStart = markup.indexOf("Output-format references · broad structure only");
  assert.ok(contentStart >= 0 && outputStart > contentStart);
  const contentReferenceMarkup = markup.slice(contentStart, outputStart);
  for (const reference of crime.goldenReferences) assert.ok(contentReferenceMarkup.includes(reference.name));
  assert.ok(markup.includes("Output-format references · broad structure only"));
  assert.ok(markup.slice(outputStart).includes("3Blue1Brown"));
  assert.ok(!contentReferenceMarkup.includes("Kurzgesagt"), "the illustrated renderer default must not replace the selected crime standard");
});
