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

/** Two soft tufts of a few wide blades: [height, lean] of every blade, fanning out from one spot. */
const TUFTS = [
  [[9, -17], [17, -9], [21, 1], [16, 11], [8, 18]],
  [[8, -13], [15, -5], [13, 6], [7, 14]],
].map((blades) => blades.map(([h, lean]) => {
  const foot = lean * 0.45;
  return `M${foot - 5} 8Q${foot - 4} ${-h * 0.5} ${lean} ${-h}Q${foot + 6} ${-h * 0.4} ${foot + 5} 8z`;
}).join(""));

/** Smooth ground with a tuft here and there; full rows of blades looked like a fence. */
function Grass({ on, shift, fill }: { on: Ridge; shift: number; fill: string }) {
  return [0, 1].map((part) => (
    <g key={part} className="meadow-sway" fill={fill} stroke={fill} strokeWidth="3" strokeLinejoin="round" style={{ "--delay": `${part * 0.3}s` } as CSSProperties}>
      {Array.from({ length: 16 }, (_, i) => i).filter((i) => i % 2 === part).map((i) => {
        const x = shift + i * 122 + Math.round(34 * Math.sin(i * 2.4 + shift));
        return <use key={i} href={`#meadow-tuft-${i % 3 ? 0 : 1}`} transform={`translate(${x} ${top(on, x).toFixed(1)}) scale(${(0.85 + (i % 4) * 0.13).toFixed(2)})`} />;
      })}
    </g>
  ));
}

const CORAL = "var(--color-coral)";
/** The butterfly starts on START and lands on END. Both stay in view on the narrowest phone, and neither sways. */
const START = 862;
const END = 1085;
const FLOWERS: [x: number, height: number, petals: string][] = [
  [70, 58, CORAL], [215, 48, "#ff9e85"], [340, 66, CORAL], [520, 52, "#fff"], [610, 62, CORAL], [800, 46, CORAL], [START, 58, "#fff"],
  [980, 50, "#ff9e85"], [END, 64, "#fff"], [1240, 54, CORAL], [1400, 47, CORAL], [1490, 63, "#ff9e85"], [1650, 55, CORAL], [1800, 60, "#fff"],
];
const ground = (x: number) => top(FRONT, x) - 6;
const head = (x: number) => ground(x) - FLOWERS.find((flower) => flower[0] === x)![1];

function Flower({ x, height, petals, index }: { x: number; height: number; petals: string; index: number }) {
  const still = x === START || x === END;
  return (
    <g transform={`translate(${x} ${ground(x).toFixed(1)})`}>
      <g className={still ? undefined : "meadow-sway"} style={{ "--delay": `${(index % 5) * 0.15}s` } as CSSProperties}>
        <path d={`M-1 18Q4 ${-height / 2} 0 ${-height}`} fill="none" stroke="#2a9c8d" strokeWidth="3" />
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
        <Grass on={NEAR} shift={50} fill="#a5ded5" />
        <path d={ridge(NEAR)} fill="#a5ded5" />
        {FLOWERS.map(([x, height, petals], index) => <Flower key={x} x={x} height={height} petals={petals} index={index} />)}
        <Grass on={FRONT} shift={12} fill="#6fcabd" />
        <path d={ridge(FRONT)} fill="#6fcabd" />
        <Butterfly />
      </svg>
    </div>
  );
}
