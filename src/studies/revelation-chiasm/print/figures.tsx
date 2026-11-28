import { levelColor } from "../colors";
import { CENTER } from "../data/compute";
import { displayLetter } from "../data/chiasm";
import { formatNumber, revRef } from "../format";
import type { LevelView, MirrorPayload } from "../types";

/**
 * The study's pictures redrawn for paper: hairlines, the chart's level
 * colours, Archivo with tabular figures, every label large enough to read
 * at the size it prints. Each viewBox is 1000 units wide and prints across
 * the 170 mm type area, so one unit is 0.17 mm.
 */

const label = "font-sans tabular";
const mid = (span: { first: number; last: number }) => (span.first + span.last) / 2;

/** Chapter ticks and numbers under a line of verses from `from` to `to` (ordinals). */
function ChapterScale({
  chapterStarts,
  total,
  x,
  y,
  above = false,
  from = 1,
  to = total,
}: {
  chapterStarts: readonly number[];
  total: number;
  x: (ordinal: number) => number;
  y: number;
  /** Ticks and numbers above the line, rather than below it. */
  above?: boolean;
  from?: number;
  to?: number;
}) {
  return (
    <g>
      {chapterStarts.map((start, i) => {
        const end = (chapterStarts[i + 1] ?? total + 1) - 1;
        if (end < from || start > to) return null;
        const a = Math.max(start, from);
        const b = Math.min(end, to);
        const width = Math.abs(x(b + 0.5) - x(a - 0.5));
        return (
          <g key={start}>
            {start >= from ? (
              <line x1={x(start - 0.5)} x2={x(start - 0.5)} y1={above ? y - 9 : y} y2={above ? y : y + 9} className="stroke-s-muted" strokeWidth={1.2} />
            ) : null}
            {/* A chapter too short to hold its number (15 has 8 verses) keeps only its tick. */}
            {width >= 22 ? (
              <text x={(x(a - 0.5) + x(b + 0.5)) / 2} y={above ? y - 14 : y + 26} textAnchor="middle" className={`${label} fill-s-muted text-[15px]`}>
                {i + 1}
              </text>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

/**
 * Revelation's verses on one line, each of the 51 pairs joined by an arc
 * in its level's colour, the centre marked between 12:9 and 12:10.
 */
export function ArcsFigure({ levels, chapterStarts, total }: Pick<MirrorPayload, "levels" | "chapterStarts"> & { total: number }) {
  const left = 30;
  const right = 970;
  const axis = 300;
  const x = (o: number) => left + ((o - 0.5) / total) * (right - left);
  const crease = x(CENTER.before + 0.5);
  return (
    <svg viewBox="0 0 1000 358" className="block h-auto w-full" role="img" aria-label={`Revelation's ${total} verses on a line, with an arc joining each of the ${levels.length} paired passages.`}>
      {levels.map((level) => {
        const a = x(mid(level.first.span));
        const b = x(mid(level.second.span));
        const d = `M${a.toFixed(1)} ${axis}Q${((a + b) / 2).toFixed(1)} ${(axis - Math.abs(b - a) * 0.6).toFixed(1)} ${b.toFixed(1)} ${axis}`;
        return <path key={level.letter} d={d} fill="none" stroke={levelColor(level.colorIndex)} strokeWidth={level.isCenter ? 2.6 : 1.7} />;
      })}
      <line x1={left} x2={right} y1={axis} y2={axis} className="stroke-s-ink" strokeWidth={1.6} />
      <ChapterScale chapterStarts={chapterStarts} total={total} x={x} y={axis} />
      <line x1={crease} x2={crease} y1={axis - 26} y2={axis + 9} className="stroke-s-ink" strokeWidth={2.6} />
      <text x={crease} y={axis + 52} textAnchor="middle" fontWeight={600} className={`${label} fill-s-ink text-[16px]`}>
        Centre, 12:9–10
      </text>
      <text x={left} y={axis + 52} className={`${label} fill-s-muted text-[15px]`}>
        Chapter 1
      </text>
      <text x={right} y={axis + 52} textAnchor="end" className={`${label} fill-s-muted text-[15px]`}>
        Chapter 22
      </text>
    </svg>
  );
}

/**
 * The book folded at its centre: the first half along the top, the second
 * half running back beneath it, and each pair a line across the fold. A
 * perfect mirror would stand every line upright.
 */
export function FoldFigure({ levels, chapterStarts, total }: Pick<MirrorPayload, "levels" | "chapterStarts"> & { total: number }) {
  const left = 30;
  const right = 970;
  const top = 58;
  const bottom = 196;
  const half = CENTER.before;
  const across = CENTER.before + CENTER.after;
  /** First half: verse 1 at the left, 12:9 at the right. */
  const xTop = (o: number) => left + ((o - 0.5) / half) * (right - left);
  /** Second half: 12:10 at the right, 22:21 at the left. */
  const xBottom = (o: number) => xTop(across - o);
  const first = levels[0];
  return (
    <svg viewBox="0 0 1000 262" className="block h-auto w-full" role="img" aria-label="Revelation folded at its centre: the first half runs left to right on top, the second half runs backwards beneath it, and each pair is joined across the fold.">
      <text x={left} y={20} className={`${label} fill-s-ink text-[15px]`} fontWeight={600}>
        First half, from 1:1
      </text>
      <text x={right} y={20} textAnchor="end" className={`${label} fill-s-ink text-[15px]`} fontWeight={600}>
        to 12:9
      </text>
      {levels.map((level) => (
        <line
          key={level.letter}
          x1={xTop(mid(level.first.span))}
          y1={top}
          x2={xBottom(mid(level.second.span))}
          y2={bottom}
          stroke={levelColor(level.colorIndex)}
          strokeWidth={level.isCenter ? 2.6 : 1.7}
        />
      ))}
      <line x1={left} x2={right} y1={top} y2={top} className="stroke-s-ink" strokeWidth={1.6} />
      <line x1={left} x2={right} y1={bottom} y2={bottom} className="stroke-s-ink" strokeWidth={1.6} />
      <ChapterScale chapterStarts={chapterStarts} total={total} x={xTop} y={top} from={1} to={half} above />
      <ChapterScale chapterStarts={chapterStarts} total={total} x={xBottom} y={bottom} from={half + 1} to={total} />
      <text x={xTop(mid(first.first.span)) + 8} y={top + 22} fill={levelColor(first.colorIndex)} fontWeight={650} className={`${label} text-[15px]`}>
        {displayLetter(first.first)}
      </text>
      <text x={xBottom(mid(first.second.span)) + 8} y={bottom - 10} fill={levelColor(first.colorIndex)} fontWeight={650} className={`${label} text-[15px]`}>
        {displayLetter(first.second)}
      </text>
      <text x={left} y={bottom + 56} className={`${label} fill-s-ink text-[15px]`} fontWeight={600}>
        Second half, back from 22:21
      </text>
      <text x={right} y={bottom + 56} textAnchor="end" className={`${label} fill-s-ink text-[15px]`} fontWeight={600}>
        to 12:10
      </text>
    </svg>
  );
}

/**
 * Verses before the centre against verses after it, one point per pair, with
 * the diagonal a perfect mirror would follow. The loosest pair is named.
 */
export function SymmetryFigure({ levels, stats }: Pick<MirrorPayload, "levels" | "stats">) {
  const size = 420;
  const m = { left: 70, top: 20, right: 20, bottom: 66 };
  const max = 210;
  const ticks = [0, 50, 100, 150, 200];
  const sx = (v: number) => m.left + (v / max) * size;
  const sy = (v: number) => m.top + size - (v / max) * size;
  const w = m.left + size + m.right;
  const h = m.top + size + m.bottom;
  const loosest = levels.find((l) => l.letter === stats.maxLetter);
  const outer = levels[0];
  const named = [outer, loosest].filter((l): l is LevelView => Boolean(l));
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="block h-auto w-full"
      role="img"
      aria-label={`Scatter plot of the ${levels.length} pairs: verses before the centre against verses after it. Correlation ${stats.correlation.toFixed(4)}.`}
    >
      {ticks.map((v) => (
        <g key={v}>
          <line x1={sx(v)} y1={sy(0)} x2={sx(v)} y2={sy(max)} className="stroke-s-line" strokeWidth={1} />
          <line x1={sx(0)} y1={sy(v)} x2={sx(max)} y2={sy(v)} className="stroke-s-line" strokeWidth={1} />
          <text x={sx(v)} y={sy(0) + 22} textAnchor="middle" className={`${label} fill-s-muted text-[14px]`}>
            {v}
          </text>
          <text x={sx(0) - 10} y={sy(v) + 5} textAnchor="end" className={`${label} fill-s-muted text-[14px]`}>
            {v}
          </text>
        </g>
      ))}
      <line x1={sx(0)} y1={sy(0)} x2={sx(max)} y2={sy(max)} className="stroke-s-ink" strokeWidth={1.2} strokeDasharray="5 6" />
      <text x={sx(24)} y={sy(42)} className={`${label} fill-s-muted text-[14px]`} transform={`rotate(-45 ${sx(24)} ${sy(42)})`}>
        a perfect mirror
      </text>
      <text x={m.left + size / 2} y={h - 10} textAnchor="middle" fontWeight={600} className={`${label} fill-s-ink text-[15px]`}>
        Verses before the centre
      </text>
      <text x={20} y={m.top + size / 2} textAnchor="middle" fontWeight={600} className={`${label} fill-s-ink text-[15px]`} transform={`rotate(-90 20 ${m.top + size / 2})`}>
        Verses after the centre
      </text>
      {levels.map((level) => (
        <circle key={level.letter} cx={sx(level.symmetry.before)} cy={sy(level.symmetry.after)} r={5.5} fill={levelColor(level.colorIndex)} />
      ))}
      {named.map((level) => (
        <text
          key={level.letter}
          x={sx(level.symmetry.before) - 12}
          y={sy(level.symmetry.after) + (level === outer ? -4 : 20)}
          textAnchor="end"
          fontWeight={650}
          fill={levelColor(level.colorIndex)}
          className={`${label} text-[15px]`}
        >
          {level.letter}, {revRef(level.first.ref)} and {revRef(level.second.ref)}
          {level === loosest ? `, ${formatNumber(stats.maxAbsDelta)} off` : ""}
        </text>
      ))}
    </svg>
  );
}

/** A level's letter on its colour, as in the study's inspector. */
export function LetterMark({ level, letter }: { level: Pick<LevelView, "colorIndex">; letter: string }) {
  return (
    <span
      className="inline-flex h-[4.6mm] min-w-[4.6mm] shrink-0 items-center justify-center rounded-[0.8mm] px-[1mm] text-[8pt] leading-none font-bold text-white tabular"
      style={{ backgroundColor: levelColor(level.colorIndex) }}
    >
      {letter}
    </span>
  );
}
