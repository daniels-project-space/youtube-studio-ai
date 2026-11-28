import {
  YOUTUBE_OUTPUT_FORMATS,
  type YoutubeOutputFormatId,
} from "@/engine/channelOutputFormat";
import {
  YOUTUBE_CHANNEL_FORMAT_STANDARDS,
  resolveChannelFormatStandard,
  type YoutubeContentSubcategoryId,
} from "@/engine/channelFormatStandards";
import { FAMILIES, type FamilyKey } from "@/engine/families";

export type ChannelFormatPreviewClasses = Record<
  "formatStandard" | "formatStandardBody" | "formatStandardModules" | "formatStandardReferences",
  string
>;

function durationLabel([minimum, maximum]: readonly [number, number]): string {
  const minutes = (seconds: number) => seconds % 60 === 0 ? `${seconds / 60} min` : `${seconds} sec`;
  return minimum === maximum ? minutes(minimum) : `${minutes(minimum)}–${minutes(maximum)}`;
}

/** Compact creator preview of the exact standard and server-selected module order. */
export function ChannelFormatStandardPreview({
  family,
  outputFormatId,
  targetSeconds,
  contentStandardId,
  modulePath,
  classNames,
}: {
  family: FamilyKey;
  outputFormatId: YoutubeOutputFormatId;
  targetSeconds: number;
  contentStandardId?: YoutubeContentSubcategoryId;
  modulePath: readonly string[] | null;
  classNames: ChannelFormatPreviewClasses;
}) {
  const standard = resolveChannelFormatStandard(family, contentStandardId);
  const familyName = FAMILIES[family].label;
  const familyDefaultStandard = YOUTUBE_CHANNEL_FORMAT_STANDARDS[family];
  const output = YOUTUBE_OUTPUT_FORMATS[outputFormatId];
  return (
    <details className={classNames.formatStandard} data-family={family}>
      <summary>
        <span>
            <strong>{contentStandardId && contentStandardId !== familyDefaultStandard.taxonomy.subcategoryId
              ? `${standard.taxonomy.subcategoryLabel} standard · ${familyName} renderer`
              : `${familyName} content standard`}</strong>
          <small>{standard.taxonomy.categoryLabel} › {standard.taxonomy.subcategoryLabel} · {standard.audienceOutcome}</small>
        </span>
        <b>Content rules</b>
      </summary>
      <div className={classNames.formatStandardBody}>
        <dl>
          <div><dt>Category</dt><dd>{standard.taxonomy.categoryLabel}</dd></div>
          <div><dt>Subcategory</dt><dd>{standard.taxonomy.subcategoryLabel}</dd></div>
          <div>
            <dt>Output formats</dt>
            <dd>Editorial category and references are independent from output shape.</dd>
          </div>
          <div><dt>Pipeline output</dt><dd>{output.label} · {output.aspectRatio} · {durationLabel([targetSeconds, targetSeconds])}</dd></div>
          <div><dt>Format intent</dt><dd>{output.note}</dd></div>
          <div><dt>Useful inputs</dt><dd>{standard.taxonomy.relevantInputs.join(" · ")}</dd></div>
          <div><dt>Pacing</dt><dd>{standard.pacing}</dd></div>
          <div><dt>Captions and overlays</dt><dd>{standard.captionsAndOverlays}</dd></div>
          <div><dt>Channel identity</dt><dd>{standard.recurringCharacters}</dd></div>
          <div><dt>Music</dt><dd>{standard.music}</dd></div>
          <div><dt>Never acceptable</dt><dd>{standard.unacceptable.join(" · ")}</dd></div>
        </dl>
        <section className={classNames.formatStandardModules} aria-label="Selected module path">
          <strong>Selected module path</strong>
          {modulePath?.length ? (
            <ol>{modulePath.map((module, index) => <li key={`${module}-${index}`}>{module.replaceAll("_", " ")}</li>)}</ol>
          ) : (
            <small>The exact module sequence appears after the server resolves this format.</small>
          )}
        </section>
        <section className={classNames.formatStandardReferences} aria-label="Golden reference channels">
          <strong>Content references · broad creative comparison</strong>
          <span>{standard.goldenReferences.map((reference, index) => (
            <span key={reference.url}>
              {index > 0 ? " · " : ""}
              <a href={reference.url} target="_blank" rel="noreferrer">{reference.name}</a>
              {reference.appliesWhen ? ` (${reference.appliesWhen})` : ""}
            </span>
          ))}</span>
        </section>
        <section className={classNames.formatStandardReferences} aria-label="Output format reference channels">
          <strong>Output-format references · broad structure only</strong>
          <span>{output.benchmarkReferences.map((reference, index) => (
            <span key={reference.url}>
              {index > 0 ? " · " : ""}
              <a href={reference.url} target="_blank" rel="noreferrer">{reference.name}</a>
              {`: ${reference.formatUse} — ${reference.benchmarkTraits.join(", ")}`}
            </span>
          ))}</span>
        </section>
      </div>
    </details>
  );
}
