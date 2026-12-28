/**
 * Low hills with a rising sun along the bottom of short account pages. The strip takes only the space that is left
 * on the screen: on a long page nothing is left, so nothing is drawn (container query in globals.css).
 * Put it last inside a flex column that is at least as high as the screen.
 */

const WIDTH = 1920;
const HEIGHT = 230;

type Ridge = [base: number, height: number, length: number, shift: number];
const FAR: Ridge = [120, 20, 250, 1.9];
const MIDDLE: Ridge = [156, 14, 200, 0.3];
const NEAR: Ridge = [190, 10, 170, 2.6];

const top = ([base, height, length, shift]: Ridge, x: number) =>
  base + height * Math.sin(x / length + shift) + height * 0.45 * Math.sin(x / (length * 0.43) + shift * 2);

function ridge(shape: Ridge) {
  let path = `M0 ${HEIGHT}V${top(shape, 0).toFixed(1)}`;
  for (let x = 32; x <= WIDTH; x += 32) path += `L${x} ${top(shape, x).toFixed(1)}`;
  return `${path}V${HEIGHT}z`;
}

const FAR_TREES = [[130, 0.62], [180, 0.8], [480, 0.7], [770, 0.6], [806, 0.78], [1120, 0.72], [1160, 0.55], [1480, 0.8], [1530, 0.6], [1790, 0.7]];
const NEAR_TREES = [[60, 1], [330, 0.85], [385, 1.12], [690, 0.95], [1075, 1.1], [1128, 0.82], [1350, 1], [1690, 1.1], [1745, 0.85]];

function Trees({ at, on, light, dark }: { at: number[][]; on: Ridge; light: string; dark: string }) {
  return at.map(([x, size], index) => (
    <g key={x} transform={`translate(${x} ${(top(on, x) + 3).toFixed(1)}) scale(${size})`}>
      <path d="M-4 4L-2-44h4L4 4z" fill="#b98f63" />
      <g className="hills-tree" style={{ "--delay": `${(index % 4) * 0.15}s` } as React.CSSProperties}>
        <ellipse cy="-66" rx="27" ry="34" fill={light} />
        <path d="M6-96c16 6 24 22 20 40-4 15-14 23-26 24 14-14 18-40 6-64z" fill={dark} />
      </g>
    </g>
  ));
}

export function Landscape({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" data-testid="landscape" className={`landscape pointer-events-none relative min-h-0 flex-[1_0_0px] overflow-hidden print:hidden ${className}`}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="xMidYMax slice"
        className="landscape-scene absolute bottom-0 left-1/2 block h-[clamp(130px,21vh,210px)] w-[max(100%,1500px)] -translate-x-1/2">
        <circle className="hills-sun" cx="1010" cy="92" r="34" fill="#ffc876" />
        <path d={ridge(FAR)} fill="#e3f4f0" />
        <Trees at={FAR_TREES} on={MIDDLE} light="#b4e3db" dark="#9fd9cf" />
        <path d={ridge(MIDDLE)} fill="#c3e9e3" />
        <Trees at={NEAR_TREES} on={NEAR} light="#35b5a6" dark="#2a9c8d" />
        <path d={ridge(NEAR)} fill="#7dcfc3" />
      </svg>
    </div>
  );
}
