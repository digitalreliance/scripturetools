import { CENTER_COLOR, LEVEL_COLORS, levelColor } from "./colors";
import { revRef } from "./format";
import type { LevelView } from "./types";

/**
 * The drawings in the study's About. Both are drawn like the rest of the
 * study: hairlines, the chart's level colours, Archivo with tabular figures.
 */

const label = "font-sans tabular";

/*
 * Type sizes are set in CSS rather than as attributes, so that in a narrow
 * column (half an iPad's screen) the drawings can letter themselves larger
 * and stay readable as they scale down.
 */
const size = {
  letter: "text-[20px] @max-xl/about:text-[28px]",
  caption: "text-[13px] @max-xl/about:text-[19px]",
  measure: "text-[13px] @max-xl/about:text-[19px]",
  ref: "text-[12px] @max-xl/about:text-[17px]",
  small: "text-[11.5px] @max-xl/about:text-[17px]",
} as const;

/**
 * What a chiasm is, in seven letters: three passages, a centre, and the same
 * three again in reverse, each pair joined by an arc in its level's colour.
 */
export function ChiasmPrimer() {
  const base = 112;
  const centre = 300;
  const xs = [52, 128, 204];
  const pairs = xs.map((x, i) => ({ x, mirror: 2 * centre - x, color: LEVEL_COLORS[i], letter: "ABC"[i] }));
  return (
    <svg viewBox="0 0 600 168" className="mx-auto block h-auto w-full max-w-[600px]" role="img" aria-labelledby="primer-title">
      <title id="primer-title">
        A chiasm drawn as letters: A, B and C, a centre, then C¹, B¹ and A¹, each letter joined to its partner by an arc.
      </title>
      {pairs.map(({ x, mirror, color, letter }) => {
        const rx = (mirror - x) / 2;
        return (
          <g key={letter}>
            <path
              d={`M${x} ${base - 18}A${rx} ${rx * 0.36} 0 0 1 ${mirror} ${base - 18}`}
              fill="none"
              stroke={color}
              strokeWidth={2}
              strokeLinecap="round"
            />
            <text x={x} y={base} textAnchor="middle" fontWeight={650} fill={color} className={`${label} ${size.letter}`}>
              {letter}
            </text>
            <text x={mirror} y={base} textAnchor="middle" fontWeight={650} fill={color} className={`${label} ${size.letter}`}>
              {letter}¹
            </text>
          </g>
        );
      })}
      <circle cx={centre} cy={base - 7} r={6} fill={CENTER_COLOR} />
      <line x1={36} x2={564} y1={base + 18} y2={base + 18} className="stroke-s-line" strokeWidth={1} />
      <text x={128} y={base + 44} textAnchor="middle" className={`${label} ${size.caption} fill-s-muted`}>
        Stated in order
      </text>
      <text x={centre} y={base + 44} textAnchor="middle" fontWeight={600} className={`${label} ${size.caption} fill-s-ink`}>
        Centre
      </text>
      <text x={472} y={base + 44} textAnchor="middle" className={`${label} ${size.caption} fill-s-muted`}>
        Repeated in reverse
      </text>
    </svg>
  );
}

/**
 * How a pair's distances are counted, on a ruler of the book's verses: the
 * outermost pair, measured to the centre from each side, with dimension lines
 * as on a technical drawing.
 */
export function CountingFigure({
  outer,
  centre,
  chapterStarts,
  total,
}: {
  outer: LevelView;
  centre: LevelView;
  chapterStarts: readonly number[];
  total: number;
}) {
  const left = 34;
  const right = 606;
  const x = (ordinal: number) => left + ((ordinal - 1) / (total - 1)) * (right - left);
  const axis = 108;
  const dim = 44;
  const before = centre.first.span.first;
  const after = centre.second.span.first;
  const xc = (x(before) + x(after)) / 2;
  const xa = x(outer.first.span.first);
  const xb = x(outer.second.span.last);
  const color = levelColor(outer.colorIndex);
  const beforeCount = outer.first.distance.max;
  const afterCount = outer.second.distance.max;

  /** A dimension line with end ticks and its measure above it. */
  const dimension = (from: number, to: number, text: string) => (
    <g>
      <line x1={from} x2={to} y1={dim} y2={dim} className="stroke-s-muted" strokeWidth={1} />
      <line x1={from} x2={from} y1={dim - 6} y2={dim + 6} className="stroke-s-muted" strokeWidth={1} />
      <line x1={to} x2={to} y1={dim - 6} y2={dim + 6} className="stroke-s-muted" strokeWidth={1} />
      <text x={(from + to) / 2} y={dim - 11} textAnchor="middle" fontWeight={600} className={`${label} ${size.measure} fill-s-ink`}>
        {text}
      </text>
    </g>
  );

  return (
    <svg viewBox="0 0 640 176" className="block h-auto w-full" role="img" aria-labelledby="counting-title">
      <title id="counting-title">
        {`Revelation's ${total} verses on a line. ${revRef(outer.first.ref)} sits ${beforeCount} verses before the centre between ${revRef(centre.first.ref)} and ${revRef(centre.second.ref)}; ${revRef(outer.second.ref)} sits ${afterCount} verses after it.`}
      </title>

      {/* Leaders from the measured points up to their dimension lines. */}
      {[xa, xc, xb].map((at) => (
        <line key={at} x1={at} x2={at} y1={dim + 6} y2={axis - 4} className="stroke-s-line" strokeWidth={1} strokeDasharray="3 3" />
      ))}
      {dimension(xa, xc - 3, `${beforeCount} verses before`)}
      {dimension(xc + 3, xb, `${afterCount} verses after`)}

      {/* The book's verses, with a tick where each chapter starts and its number between ticks. */}
      <line x1={left} x2={right} y1={axis} y2={axis} className="stroke-s-ink" strokeWidth={1.25} />
      {chapterStarts.map((start, i) => {
        const end = x(chapterStarts[i + 1] ?? total + 1);
        // A chapter too short to hold its number (15 has 8 verses) keeps only its tick.
        const roomy = end - x(start) >= 15;
        return (
          <g key={start}>
            <line x1={x(start)} x2={x(start)} y1={axis} y2={axis + 6} className="stroke-s-muted" strokeWidth={1} />
            {roomy ? (
              <text
                x={(x(start) + end) / 2}
                y={axis + 20}
                textAnchor="middle"
                className={`${label} fill-s-muted text-[10px] @max-xl/about:hidden`}
              >
                {i + 1}
              </text>
            ) : null}
          </g>
        );
      })}

      {/* The centre, between 12:9 and 12:10. */}
      <line x1={xc} x2={xc} y1={axis - 22} y2={axis + 6} className="stroke-s-ink" strokeWidth={2} />
      <text x={xc - 6} y={axis - 10} textAnchor="end" fontWeight={600} className={`${label} ${size.ref} fill-s-ink`}>
        {revRef(centre.first.ref)}
      </text>
      <text x={xc + 6} y={axis - 10} fontWeight={600} className={`${label} ${size.ref} fill-s-ink`}>
        {revRef(centre.second.ref)}
      </text>

      {/* The outermost pair. */}
      <circle cx={xa} cy={axis} r={5} fill={color} />
      <circle cx={xb} cy={axis} r={5} fill={color} />
      <text x={xa + 9} y={axis - 10} fontWeight={600} fill={color} className={`${label} ${size.ref}`}>
        {revRef(outer.first.ref)}
      </text>
      <text x={xb - 9} y={axis - 10} textAnchor="end" fontWeight={600} fill={color} className={`${label} ${size.ref}`}>
        {revRef(outer.second.ref)}
      </text>

      <text x={left} y={axis + 48} className={`${label} ${size.small} fill-s-muted`}>
        Verse 1
      </text>
      <text x={(left + right) / 2} y={axis + 48} textAnchor="middle" className={`${label} ${size.small} fill-s-muted`}>
        Chapters 1 to {chapterStarts.length}
      </text>
      <text x={right} y={axis + 48} textAnchor="end" className={`${label} ${size.small} fill-s-muted`}>
        Verse {total}
      </text>
    </svg>
  );
}

/** A level's letter on its colour, as in the inspector. */
export function LevelSwatch({ level, size = "md" }: { level: LevelView; size?: "md" | "lg" }) {
  return (
    <span
      className={
        size === "lg"
          ? "inline-flex h-9 min-w-9 items-center justify-center rounded-control px-2 text-[13px] font-bold text-white tabular"
          : "inline-flex h-6 min-w-6 items-center justify-center rounded-tag px-1.5 text-[12px] font-bold text-white tabular"
      }
      style={{ backgroundColor: levelColor(level.colorIndex) }}
    >
      {level.letter}
    </span>
  );
}
