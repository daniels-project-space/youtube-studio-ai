import { YOUTUBE_CHANNEL_FORMAT_STANDARDS } from "@/engine/channelFormatStandards";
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
  modulePath,
  classNames,
}: {
  family: FamilyKey;
  modulePath: readonly string[] | null;
  classNames: ChannelFormatPreviewClasses;
}) {
  const standard = YOUTUBE_CHANNEL_FORMAT_STANDARDS[family];
  const familyName = FAMILIES[family].label;
  return (
    <details className={classNames.formatStandard} data-family={family}>
      <summary>
        <span>
          <strong>{familyName} standard</strong>
          <small>{durationLabel(standard.lengthSeconds)} · {standard.aspectRatio} · {standard.audienceOutcome}</small>
        </span>
        <b>Format rules</b>
      </summary>
      <div className={classNames.formatStandardBody}>
        <dl>
          <div><dt>Length and canvas</dt><dd>{durationLabel(standard.lengthSeconds)} · {standard.aspectRatio}</dd></div>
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
          <strong>Reference channels · broad format comparison</strong>
          <span>{standard.goldenReferences.map((reference, index) => (
            <span key={reference.url}>
              {index > 0 ? " · " : ""}
              <a href={reference.url} target="_blank" rel="noreferrer">{reference.name}</a>
            </span>
          ))}</span>
        </section>
      </div>
    </details>
  );
}
