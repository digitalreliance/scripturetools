import { BookOpenText, ChevronDown, ChevronUp, Footprints, Info } from "lucide-react";
import { Passage } from "@/components/bible/Passage";
import { Field, PanelSection, ToolButton } from "@/components/shell/parts";
import { levelColor } from "./colors";
import { displayLetter } from "./data/chiasm";
import { distanceSentence, formatNumber, longRef } from "./format";
import type { LevelView, MemberView, MirrorPayload, MirrorVerse } from "./types";

function MemberCard({
  member,
  level,
  verses,
  onShowInText,
}: {
  member: MemberView;
  level: LevelView;
  verses: MirrorVerse[];
  onShowInText: () => void;
}) {
  const passage = verses.slice(member.span.first - 1, member.span.last).map((v) => ({ chapter: v.c, n: v.v, t: v.t, p: v.p }));
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[15px] font-semibold tracking-[-0.01em]">
          <span className="mr-2 tabular" style={{ color: levelColor(level.colorIndex) }}>
            {displayLetter(member)}
          </span>
          {longRef(member.ref)}
        </h3>
      </div>
      <p className="mt-0.5 text-ui text-s-muted">{distanceSentence(member.distance, member.prime)}</p>
      <div
        className="mt-3 border-l-2 pl-3 font-scripture text-[15.5px] leading-[1.7] text-s-ink"
        style={{ borderColor: levelColor(level.colorIndex), ["--scripture-highlight" as string]: `color-mix(in oklab, ${levelColor(level.colorIndex)} 18%, transparent)` }}
      >
        <Passage verses={passage} highlight={member.phrases} showNumbers={passage.length > 1} />
      </div>
      <ToolButton variant="ghost" icon={<BookOpenText aria-hidden />} onClick={onShowInText} className="mt-2 -ml-2.5 text-s-muted hover:text-s-ink">
        Show in the text
      </ToolButton>
    </div>
  );
}

function PairPanel({
  level,
  payload,
  onShowInText,
  onWalk,
  onStep,
  onShowAbout,
}: {
  level: LevelView | undefined;
  payload: MirrorPayload;
  onShowInText: (half: "first" | "second") => void;
  onWalk: () => void;
  onStep: (direction: -1 | 1) => void;
  onShowAbout: () => void;
}) {
  if (!level) {
    return (
      <div className="px-4 py-8">
        <h2 className="text-[15px] font-semibold">Pick a pair</h2>
        <p className="mt-2 text-ui leading-relaxed text-s-muted">
          Choose any level in the outline or on the canvas to read both of its passages side by side. Or walk the whole
          structure, one level at a time, from the first verse to the centre.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <ToolButton variant="outline" icon={<Footprints aria-hidden />} onClick={onWalk}>
            Walk to the centre
          </ToolButton>
          <ToolButton variant="ghost" icon={<Info aria-hidden />} onClick={onShowAbout} className="text-s-muted hover:text-s-ink">
            About this study
          </ToolButton>
        </div>
      </div>
    );
  }
  const { delta } = level.symmetry;
  const discrepancies = payload.discrepancies.filter((d) => d.letter === level.letter);
  const notes = payload.notes.filter((n) => n.letter === level.letter);
  return (
    <div>
      <PanelSection>
        <div className="flex items-center gap-2">
          <span
            className="inline-flex h-6 min-w-6 items-center justify-center rounded-[5px] px-1.5 text-[12px] font-bold text-white tabular"
            style={{ backgroundColor: levelColor(level.colorIndex) }}
          >
            {level.letter}
          </span>
          <h2 className="min-w-0 flex-1 text-[16px] font-semibold tracking-[-0.01em]">{level.theme}</h2>
          {/* The arrow keys' job, for a finger or a mouse. */}
          <div className="-my-1 -mr-1.5 flex shrink-0 text-s-muted">
            <ToolButton
              icon={<ChevronUp aria-hidden />}
              aria-label="Previous level, outward (↑)"
              title="Previous level, outward (↑)"
              disabled={level.level === 1}
              onClick={() => onStep(-1)}
              className="hover:text-s-ink"
            />
            <ToolButton
              icon={<ChevronDown aria-hidden />}
              aria-label="Next level, inward (↓)"
              title="Next level, inward (↓)"
              disabled={level.level === payload.levels.length}
              onClick={() => onStep(1)}
              className="hover:text-s-ink"
            />
          </div>
        </div>
        <p className="mt-1.5 text-ui text-s-muted">
          {level.isCenter ? "The centre of the book" : `Level ${level.level} of ${payload.levels.length}, counting inward from the outermost pair`}
        </p>
      </PanelSection>
      {/* Where the inspector is wide (beneath the canvas on an iPad), the two halves sit side by side. */}
      <div className="border-b border-s-line @2xl/inspector:grid @2xl/inspector:grid-cols-2">
        <PanelSection title="First half" className="@2xl/inspector:border-r @2xl/inspector:border-b-0">
          <MemberCard member={level.first} level={level} verses={payload.verses} onShowInText={() => onShowInText("first")} />
        </PanelSection>
        <PanelSection title="Its mirror">
          <MemberCard member={level.second} level={level} verses={payload.verses} onShowInText={() => onShowInText("second")} />
        </PanelSection>
      </div>
      <PanelSection title="Symmetry">
        <Field label="Before the centre">{formatNumber(level.symmetry.before)} verses</Field>
        <Field label="After the centre">{formatNumber(level.symmetry.after)} verses</Field>
        <Field label="Difference">
          {delta === 0 ? "None, an exact mirror" : `${formatNumber(Math.abs(delta))} ${Math.abs(delta) === 1 ? "verse" : "verses"}`}
        </Field>
        {discrepancies.map((d) => (
          <p key={`${d.letter}${d.prime}`} className="mt-2 text-[12px] leading-relaxed text-s-muted">
            The chart prints {d.printed} for {displayLetter(d)}; counting KJV verses gives {d.computed.min === d.computed.max ? d.computed.min : `${d.computed.min}–${d.computed.max}`}.
          </p>
        ))}
        {notes.map((n) => (
          <p key={`${n.letter}${n.prime}`} className="mt-2 text-[12px] leading-relaxed text-s-muted">
            {displayLetter(n)}: {n.note}
          </p>
        ))}
      </PanelSection>
    </div>
  );
}

/** The inspector: the chosen pair, both halves in full, and how closely they mirror. */
export function Inspector({
  payload,
  level,
  onShowInText,
  onWalk,
  onStep,
  onShowAbout,
}: {
  payload: MirrorPayload;
  level: LevelView | undefined;
  onShowInText: (half: "first" | "second") => void;
  onWalk: () => void;
  onStep: (direction: -1 | 1) => void;
  onShowAbout: () => void;
}) {
  return (
    <PairPanel level={level} payload={payload} onShowInText={onShowInText} onWalk={onWalk} onStep={onStep} onShowAbout={onShowAbout} />
  );
}
