import type { CSSProperties } from "react";

/**
 * A low meadow along the bottom of short account pages. A butterfly flies from one flower to another and stays there.
 * The strip takes only the space that is left on the screen: on a long page nothing is left, so nothing is drawn
 * (container query in globals.css). It is also left out where the butterfly would not have room to fly.
 * Put it last inside a flex column that is at least as high as the screen.
 */

const WIDTH = 1920;
const HEIGHT = 230;

type Ridge = [base: number, height: number, length: number, shift: number];
const FAR: Ridge = [128, 16, 260, 0.4];
const MIDDLE: Ridge = [156, 13, 210, 2.2];
const NEAR: Ridge = [182, 9, 190, 1.1];
const FRONT: Ridge = [202, 7, 150, 3];

const top = ([base, height, length, shift]: Ridge, x: number) =>
  base + height * Math.sin(x / length + shift) + height * 0.45 * Math.sin(x / (length * 0.43) + shift * 2);

function ridge(shape: Ridge) {
  let path = `M0 ${HEIGHT}V${top(shape, 0).toFixed(1)}`;
  for (let x = 32; x <= WIDTH; x += 32) path += `L${x} ${top(shape, x).toFixed(1)}`;
  return `${path}V${HEIGHT}z`;
}

/** Three tufts of grass, repeated along the ridges: [offset, height, lean] of every blade. */
const TUFT = 42;
const TUFTS = [
  [[2, 30, 6], [9, 41, -5], [15, 26, 9], [23, 45, 3], [30, 33, -8], [37, 38, 10]],
  [[1, 24, -7], [8, 36, 8], [17, 44, -2], [22, 28, 11], [31, 40, 5], [38, 25, -6]],
  [[3, 42, 4], [11, 27, -9], [16, 35, 7], [25, 24, 2], [29, 43, -4], [36, 31, 12]],
].map((blades) => blades.map(([x, h, lean]) => `M${x - 3} 8Q${x + lean * 0.25} ${-h * 0.6} ${x + lean} ${-h}Q${x + 3 + lean * 0.2} ${-h * 0.5} ${x + 3} 8z`).join(""));

/** One row of grass, in three interleaved parts that sway one after another. */
function Grass({ on, size, fill }: { on: Ridge; size: number; fill: string }) {
  const count = Math.ceil(WIDTH / TUFT);
  return [0, 1, 2].map((part) => (
    <g key={part} className="meadow-sway" fill={fill} style={{ "--delay": `${part * 0.2}s` } as CSSProperties}>
      {Array.from({ length: count }, (_, i) => i).filter((i) => i % 3 === part).map((i) => (
        <use key={i} href={`#meadow-tuft-${(i * 2 + Math.floor(i / 3)) % 3}`} transform={`translate(${i * TUFT} ${top(on, i * TUFT + TUFT / 2).toFixed(1)}) scale(1 ${size})`} />
      ))}
    </g>
  ));
}

const CORAL = "var(--color-coral)";
/** The butterfly starts on START and lands on END. Both stay in view on the narrowest phone, and neither sways. */
const START = 862;
const END = 1085;
const FLOWERS: [x: number, height: number, petals: string][] = [
  [70, 58, CORAL], [215, 48, "#fff"], [340, 66, "#ff9e85"], [520, 52, "#fff"], [610, 62, CORAL], [800, 46, CORAL], [START, 58, "#fff"],
  [980, 50, "#ff9e85"], [END, 64, "#fff"], [1240, 54, CORAL], [1400, 47, CORAL], [1490, 63, "#fff"], [1650, 55, "#ff9e85"], [1800, 60, "#fff"],
];
const ground = (x: number) => top(FRONT, x) - 6;
const head = (x: number) => ground(x) - FLOWERS.find((flower) => flower[0] === x)![1];

function Flower({ x, height, petals, index }: { x: number; height: number; petals: string; index: number }) {
  const still = x === START || x === END;
  return (
    <g transform={`translate(${x} ${ground(x).toFixed(1)})`}>
      <g className={still ? undefined : "meadow-sway"} style={{ "--delay": `${(index % 5) * 0.15}s` } as CSSProperties}>
        <path d={`M0 0Q3 ${-height / 2} 0 ${-height}`} fill="none" stroke="#2a9c8d" strokeWidth="3" />
        <path d={`M1 ${-height * 0.35}q12-12 17-5-6 9-17 5z`} fill="#2a9c8d" />
        <g transform={`translate(0 ${-height})`} fill={petals}>
          {[0, 72, 144, 216, 288].map((turn) => <ellipse key={turn} cy="-7" rx="4.6" ry="7" transform={`rotate(${turn})`} />)}
          <circle r="4.6" fill="#ffc64d" />
        </g>
      </g>
    </g>
  );
}

function Butterfly() {
  const from = { "--from-x": `${START - END}px`, "--from-y": `${(head(START) - head(END)).toFixed(1)}px` } as CSSProperties;
  return (
    <g transform={`translate(${END} ${(head(END) - 9).toFixed(1)})`} style={from}>
      <g className="meadow-fly-across">
        <g className="meadow-fly-up" data-testid="butterfly">
          <path className="meadow-wing-left" d="M0 0C-16-20-28-8-18 3-26 14-8 18 0 4z" fill="#ff9e85" />
          <path className="meadow-wing-right" d="M0 0C16-20 28-8 18 3 26 14 8 18 0 4z" fill={CORAL} />
          <path d="M0-5v15" stroke="var(--color-ink)" strokeWidth="3" strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
}

export function Landscape({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" data-testid="landscape" className={`landscape pointer-events-none relative min-h-0 flex-[1_0_0px] overflow-hidden print:hidden ${className}`}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="xMidYMax slice"
        className="landscape-scene absolute bottom-0 left-1/2 block h-[clamp(130px,21vh,210px)] w-[max(100%,1500px)] -translate-x-1/2 overflow-visible">
        <defs>{TUFTS.map((path, index) => <path key={path} id={`meadow-tuft-${index}`} d={path} />)}</defs>
        <path d={ridge(FAR)} fill="#eaf7f4" />
        <path d={ridge(MIDDLE)} fill="#d3eee9" />
        <Grass on={NEAR} size={1} fill="#a5ded5" />
        <path d={ridge(NEAR)} fill="#a5ded5" />
        {FLOWERS.map(([x, height, petals], index) => <Flower key={x} x={x} height={height} petals={petals} index={index} />)}
        <Grass on={FRONT} size={0.75} fill="#6fcabd" />
        <path d={ridge(FRONT)} fill="#6fcabd" />
        <Butterfly />
      </svg>
    </div>
  );
}
