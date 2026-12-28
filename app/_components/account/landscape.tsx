/**
 * A quiet pond along the bottom of short account pages: the place where our tortoise lives, without the tortoise.
 * The reeds bend in a light wind and the lilies open once, within five seconds, then everything is still:
 * the page above keeps the attention. The motions are the "pond-" rules in globals.css.
 * The strip takes only the space that is left on the screen: on a long page nothing is left, so nothing is drawn
 * (container query in globals.css). Put it last inside a flex column that is at least as high as the screen.
 */

const WIDTH = 1920;
const HEIGHT = 230;

type Line = [base: number, height: number, length: number, shift: number];
const HILL: Line = [118, 17, 260, 0.4];
const SHORE: Line = [148, 6, 260, 2.2];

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

/** Every reed of a clump: [height, distance from the middle]. */
const REEDS = [[78, -30], [104, -15], [88, 0], [66, 15], [96, 30]];

function Reeds({ x, count = REEDS.length }: { x: number; count?: number }) {
  return (
    <g transform={`translate(${x} 176) scale(.95)`}>
      {REEDS.slice(0, count).map(([height, foot], index) => {
        const lean = foot * 0.35;
        return (
          <g key={foot} transform={`translate(${foot} 0)`}>
            <g className="pond-reed" style={{ animationDelay: `${(index * 0.13).toFixed(2)}s` }}>
              <path d={`M0 0Q${(lean * 0.2).toFixed(1)} ${-height / 2} ${lean} ${-height}`} fill="none" stroke="#4aa88f" strokeWidth="3.5" strokeLinecap="round" />
              <rect x={lean - 4.5} y={-height - 4} width="9" height="27" rx="4.5" fill="#b98a62" />
              <path d={`M2 0Q${lean + 14} ${(-height * 0.35).toFixed(1)} ${lean + 17} ${(-height * 0.66).toFixed(1)}Q${lean + 5} ${(-height * 0.3).toFixed(1)} -4 0z`} fill="#62bda3" />
            </g>
          </g>
        );
      })}
    </g>
  );
}

/** A water lily leaf with its notch and two veins. */
function Leaf({ x, y, width: w, fill }: { x: number; y: number; width: number; fill: string }) {
  const at = (...points: number[]) => points.map((point) => (point * w).toFixed(1)).join(" ");
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 0L${at(1, -0.09)}A${at(1, 0.27)} 0 1 1 ${at(0.72, -0.19)}z`} fill={fill} />
      <path d={`M${at(-0.1, -0.02)}L${at(-0.72, -0.07)}M${at(-0.05, 0.05)}L${at(-0.4, 0.15)}`} stroke="#7fd0bf" strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

const PETALS: [angle: number, fill: string][] = [[-62, "#ff9d84"], [62, "#ff9d84"], [-32, "#ffb5a1"], [32, "#ffb5a1"], [0, "#ffd0c2"]];

function Lily({ x, y, size = 1, delay }: { x: number; y: number; size?: number; delay: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <g className="pond-lily" style={{ animationDelay: `${delay}s` }}>
        {PETALS.map(([angle, fill]) => (
          <path key={angle} transform={`rotate(${angle})`} d="M0 0C-9 -8 -8 -19 0 -26C8 -19 9 -8 0 0z" fill={fill} />
        ))}
      </g>
    </g>
  );
}

export function Landscape({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" data-testid="landscape" className={`landscape pointer-events-none relative min-h-0 flex-[1_0_0px] overflow-hidden print:hidden ${className}`}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="xMidYMax slice"
        className="landscape-scene absolute bottom-0 left-1/2 block h-[clamp(130px,21vh,210px)] w-[max(100%,1500px)] -translate-x-1/2 overflow-visible">
        <path d={area(HILL, hillAt)} fill="#dcf3ee" />
        <g fill="#7ecbb9" stroke="#7ecbb9" strokeWidth="3" strokeLinejoin="round">
          {[[260, 1], [640, 0.85], [1085, 0.9], [1330, 1], [1720, 0.9]].map(([x, size], index) => (
            <path key={x} d={TUFTS[index % 2]} transform={`translate(${x} ${hillAt(SHORE, x).toFixed(1)}) scale(${size})`} />
          ))}
        </g>
        <path d={area(SHORE, hillAt)} fill="#aee0d3" />
        <path d={area([168, 4, 170, 2.4], waveAt)} fill="#8ed6d8" />
        <Reeds x={345} />
        <Reeds x={800} />
        <Reeds x={1470} count={4} />
        <path d={area([192, 4, 130, 0.4], waveAt)} fill="#66c3ca" />
        <path d="M250 213h34M770 212h42M960 216h26M1190 214h36M1500 216h30M1790 212h40" stroke="#d3f1f1" strokeWidth="3" strokeLinecap="round" />
        <Leaf x={590} y={216} width={22} fill="#57b9a6" />
        <Leaf x={1012} y={217} width={22} fill="#57b9a6" />
        <Leaf x={520} y={205} width={34} fill="#3aa894" />
        <Leaf x={1080} y={206} width={38} fill="#3aa894" />
        <Leaf x={1580} y={206} width={34} fill="#3aa894" />
        <Lily x={514} y={202} size={0.9} delay={0.7} />
        <Lily x={1072} y={203} delay={0.5} />
        <Lily x={1574} y={203} size={0.9} delay={0.9} />
      </svg>
    </div>
  );
}
