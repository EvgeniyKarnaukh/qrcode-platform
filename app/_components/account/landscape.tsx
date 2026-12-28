/**
 * A quiet pond along the bottom of short account pages: the place where our tortoise lives, without the tortoise.
 * Pale and still on purpose, so that the page above keeps the attention.
 * The strip takes only the space that is left on the screen: on a long page nothing is left, so nothing is drawn
 * (container query in globals.css). Put it last inside a flex column that is at least as high as the screen.
 */

const WIDTH = 1920;
const HEIGHT = 230;

type Line = [base: number, height: number, length: number, shift: number];
const HILL: Line = [128, 16, 260, 0.4];
const SHORE: Line = [156, 5, 260, 2.2];

const hillAt = ([base, height, length, shift]: Line, x: number) =>
  base + height * Math.sin(x / length + shift) + height * 0.45 * Math.sin(x / (length * 0.43) + shift * 2);
const waveAt = ([base, height, length, shift]: Line, x: number) => base + height * Math.sin(x / length + shift);

function area(line: Line, at: typeof hillAt) {
  let path = `M0 ${HEIGHT}V${at(line, 0).toFixed(1)}`;
  for (let x = 32; x <= WIDTH; x += 32) path += `L${x} ${at(line, x).toFixed(1)}`;
  return `${path}V${HEIGHT}z`;
}

/** Soft tufts of a few wide blades: [height, lean] of every blade, fanning out from one spot. */
const TUFTS = [
  [[8, -13], [15, -5], [13, 6], [7, 14]],
  [[9, -17], [17, -9], [21, 1], [16, 11], [8, 18]],
].map((blades) => blades.map(([h, lean]) => {
  const foot = lean * 0.45;
  return `M${foot - 5} 8Q${foot - 4} ${-h * 0.5} ${lean} ${-h}Q${foot + 6} ${-h * 0.4} ${foot + 5} 8z`;
}).join(""));

function Stone({ x, width, height, fill }: { x: number; width: number; height: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${(hillAt(SHORE, x) + 3).toFixed(1)})`}>
      <path fill={fill} d={`M${-width} 4C${-width} ${-height * 0.7} ${-width * 0.45} ${-height} 0 ${-height}S${width * 0.95} ${-height * 0.6} ${width} 4z`} />
      <path d={`M${-width * 0.55} ${-height * 0.52}Q${-width * 0.3} ${-height * 0.8} ${width * 0.05} ${-height * 0.78}`} fill="none" stroke="#e6f1ef" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

/** A water lily leaf with its notch. */
const leaf = (x: number, y: number, w: number) =>
  `M${x} ${y}L${x + w} ${(y - w * 0.09).toFixed(1)}A${w} ${(w * 0.27).toFixed(1)} 0 1 1 ${(x + w * 0.72).toFixed(1)} ${(y - w * 0.19).toFixed(1)}z`;

export function Landscape({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" data-testid="landscape" className={`landscape pointer-events-none relative min-h-0 flex-[1_0_0px] overflow-hidden print:hidden ${className}`}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="xMidYMax slice"
        className="landscape-scene absolute bottom-0 left-1/2 block h-[clamp(130px,21vh,210px)] w-[max(100%,1500px)] -translate-x-1/2 overflow-visible">
        <path d={area(HILL, hillAt)} fill="#eff9f7" />
        <g fill="#d9efeb" stroke="#d9efeb" strokeWidth="3" strokeLinejoin="round">
          {[[260, 1], [640, 0.85], [1330, 1], [1720, 0.9]].map(([x, size], index) => (
            <path key={x} d={TUFTS[index % 2]} transform={`translate(${x} ${hillAt(SHORE, x).toFixed(1)}) scale(${size})`} />
          ))}
        </g>
        <Stone x={905} width={30} height={20} fill="#d3e4e2" />
        <Stone x={944} width={18} height={12} fill="#c9dddb" />
        <path d={area(SHORE, hillAt)} fill="#d9efeb" />
        <path d={area([172, 3.5, 170, 2.4], waveAt)} fill="#cdeaea" />
        <path d={area([192, 3.5, 130, 0.4], waveAt)} fill="#b9e1e1" />
        <path d={leaf(520, 206, 34) + leaf(1090, 209, 36) + leaf(1560, 206, 32)} fill="#93d2c8" />
        <path d={leaf(588, 216, 24) + leaf(1024, 218, 22)} fill="#a3d9d0" />
      </svg>
    </div>
  );
}
