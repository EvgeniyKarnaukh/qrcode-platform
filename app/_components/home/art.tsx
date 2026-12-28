import { createMatrix, matrixToPath } from "@/modules/qr-render";

/**
 * Drawings of the home page. Every code in them is real and opens our own site.
 * Colours are the tortoise palette plus a few warm tints that only the drawings use.
 * Motion lives in globals.css and starts when PlayOnView marks the drawing.
 */

const CODE = createMatrix("HTTPS://LIFETIMEQRCODE.COM", "Q");
const INK = "var(--color-ink)";
const AQUA = "var(--color-aqua)";
const CORAL = "var(--color-coral)";

/** Shapes the drawings share; put it once on the page, before the first drawing. */
export function HomeArtDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" className="absolute">
      <defs>
        <symbol id="home-code" viewBox={`0 0 ${CODE.size} ${CODE.size}`}><path shapeRendering="crispEdges" d={matrixToPath(CODE, 0)} /></symbol>
        <g id="home-head">
          <rect x="-42" y="-86" width="84" height="100" rx="40" fill={AQUA} />
          <ellipse cx="-31" cy="-48" rx="7" ry="5" fill={CORAL} />
          <ellipse cx="31" cy="-48" rx="7" ry="5" fill={CORAL} />
          <path d="M-8-47q8 8 16 0" fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
        </g>
      </defs>
    </svg>
  );
}

function Code({ x, y, size }: { x: number; y: number; size: number }) {
  return <use href="#home-code" x={x} y={y} width={size} height={size} fill={INK} stroke="none" />;
}

function Head() {
  return (
    <>
      <use href="#home-head" />
      <g className="art-eyes" fill={INK}>
        <ellipse cx="-20" cy="-61" rx="9.5" ry="10.5" />
        <ellipse cx="20" cy="-61" rx="9.5" ry="10.5" />
        <circle cx="-17" cy="-65" r="3.5" fill="#fff" />
        <circle cx="23" cy="-65" r="3.5" fill="#fff" />
      </g>
    </>
  );
}

/** Two soft waves along the bottom of the hero; the lower one has the colour of the block below. */
export function HeroWaves() {
  return (
    <div aria-hidden="true" className="hero-waves absolute inset-0 -z-10">
      <svg viewBox="0 0 1200 150" preserveAspectRatio="none" className="absolute -bottom-px left-[-6%] h-[150px] w-[112%]">
        <path fill="#a5ded5" d="M0 70C150 10 300 10 460 58S800 120 960 66s180-40 240-20v104H0z" />
      </svg>
      <svg viewBox="0 0 1200 92" preserveAspectRatio="none" className="absolute -bottom-px left-[-6%] h-[92px] w-[112%]">
        <path fill="#eef9f6" d="M0 44C140 84 280 82 430 44S730 4 880 40s230 36 320 6v46H0z" />
      </svg>
    </div>
  );
}

const RAIN = Array.from({ length: 16 }, (_, i) => `M${40 + ((i * 47) % 600)} ${30 + ((i * 71) % 200)}l-9 30`).join("");
const SNOW = Array.from({ length: 24 }, (_, i) => ({ x: 20 + ((i * 53) % 600), y: 20 + ((i * 83) % 300), r: 4 + (i % 3) * 1.6 }));

/** Rain and snow pass, the tortoise stays with the same code. At rest: a sunny day. */
export function WeatherArt({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 600 500" role="img" aria-label={label} className="mx-auto block w-full max-w-[640px] overflow-visible">
      <circle className="art-sun" cx="488" cy="92" r="52" fill="#ffc64d" />
      <g className="art-rain opacity-0">
        <path d="M70 96a40 40 0 0 1 60-34 54 54 0 0 1 98 16 36 36 0 0 1 6 72H104a36 36 0 0 1-34-54zM386 76a34 34 0 0 1 50-28 46 46 0 0 1 84 14 31 31 0 0 1 5 62H416a31 31 0 0 1-30-48z" fill="#64817d" />
        <path className="art-fall" d={RAIN} stroke="var(--color-evergreen)" strokeWidth="6" strokeLinecap="round" />
      </g>
      <g className="art-snow opacity-0">
        <g className="art-fall" fill="#fff">{SNOW.map(({ x, y, r }) => <circle key={x} cx={x} cy={y} r={r} />)}</g>
      </g>
      <ellipse cx="300" cy="472" rx="230" ry="18" fill="#6fcabd" />
      <g transform="translate(108 14) scale(.96)">
        <g fill={AQUA}>
          <ellipse cx="52" cy="150" rx="58" ry="33" transform="rotate(38 52 150)" />
          <ellipse cx="348" cy="150" rx="58" ry="33" transform="rotate(-38 348 150)" />
          <ellipse cx="56" cy="392" rx="58" ry="33" transform="rotate(-42 56 392)" />
          <ellipse cx="344" cy="392" rx="58" ry="33" transform="rotate(42 344 392)" />
          <path d="M178 420h44l-22 44z" stroke={AQUA} strokeWidth="8" strokeLinejoin="round" />
        </g>
        <g transform="translate(200 104) scale(1.12)"><Head /></g>
        <rect x="49" y="110" width="302" height="302" rx="42" fill="#fff" stroke={INK} strokeWidth="10" />
        <Code x={90} y={151} size={220} />
      </g>
      <path className="art-snowcap opacity-0" transform="translate(-1 0)" fill="#fff" d="M190 128a28 16 0 0 1 40-10 40 22 0 0 1 60-4 44 24 0 0 1 70 0 34 18 0 0 1 52 14z" />
    </svg>
  );
}

/** The tortoise looks over the edge of the footer. */
export function PeekingTortoise() {
  return (
    <div aria-hidden="true" data-play className="mx-auto h-24 max-w-[1200px] overflow-hidden px-5 md:px-8 lg:px-[60px]">
      <svg viewBox="-60 -96 120 96" className="ml-auto block w-[120px]"><g className="art-rise"><Head /></g></svg>
    </div>
  );
}

const useArt = "mb-2.5 block h-auto w-full rounded-[18px]";

export function RestaurantArt() {
  return (
    <svg viewBox="0 0 300 220" aria-hidden="true" className={useArt}>
      <path fill="#ffd9cd" d="M0 0h300v220H0z" />
      <circle cx="238" cy="52" r="70" fill="#ffc6b5" />
      <path fill="#e9c9a3" d="M0 160h300v60H0z" />
      <path fill="#f6e3cd" d="M0 160h300v9H0z" />
      <path d="M148 62l18 118h-16z" fill="#d6e4e1" />
      <path d="M52 62h96l8 118H44z" fill="#fff" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <Code x={66} y={82} size={68} />
      <path d="M80 164h40" stroke={CORAL} strokeWidth="6" strokeLinecap="round" />
      <g className="art-steam" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round">
        <path d="M212 118q-8-9 0-18t0-18" />
        <path d="M232 118q-8-9 0-18t0-18" />
      </g>
      <ellipse cx="222" cy="184" rx="48" ry="8" fill="#fff" stroke={INK} strokeWidth="4" />
      <path d="M250 142h8a14 14 0 0 1 0 28h-12" fill="none" stroke={INK} strokeWidth="5" />
      <path d="M190 132h62v22a26 26 0 0 1-26 26h-10a26 26 0 0 1-26-26z" fill={AQUA} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    </svg>
  );
}

export function PackagingArt() {
  return (
    <svg viewBox="0 0 300 220" aria-hidden="true" className={useArt}>
      <path fill="var(--color-aqua-soft)" d="M0 0h300v220H0z" />
      <path fill="#7dcfc3" d="M0 172h300v48H0z" />
      <ellipse cx="154" cy="192" rx="100" ry="9" fill="#54b5a8" />
      <g className="art-box">
        <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
          <path d="M72 84h118v106H72z" fill="#e9c9a3" />
          <path d="M190 84l42-28v104l-42 30z" fill="#cda579" />
          <path d="M72 84l42-28h118l-42 28z" fill="#f6e3cd" />
          <path d="M122 84l42-28h20l-42 28v18h-20z" fill={CORAL} />
        </g>
        <rect x="98" y="110" width="66" height="66" rx="5" fill="#fff" />
        <Code x={104} y={116} size={54} />
      </g>
    </svg>
  );
}

const FLAGS = [[24, 28, CORAL], [76, 38, "#fff"], [128, 43, AQUA], [180, 42, CORAL], [232, 36, "#fff"]] as const;

export function EventArt() {
  return (
    <svg viewBox="0 0 300 220" aria-hidden="true" className={useArt}>
      <path fill="var(--color-evergreen)" d="M0 0h300v220H0z" />
      <circle cx="60" cy="190" r="76" fill="var(--color-evergreen-deep)" />
      <circle cx="256" cy="204" r="88" fill="var(--color-evergreen-deep)" />
      <path d="M0 22q150 44 300 0" fill="none" stroke="#fff" strokeWidth="3" />
      {FLAGS.map(([x, y, fill]) => <path key={x} className="art-flag" d={`M${x} ${y}h30l-15 26z`} fill={fill} />)}
      <path d="M92 178v42M208 178v42" stroke="#cda579" strokeWidth="8" />
      <rect x="82" y="66" width="136" height="126" rx="6" fill="#fff" stroke={INK} strokeWidth="4" />
      <path d="M84 68h132v28H84z" fill={CORAL} />
      <path d="M100 82h72" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      <Code x={114} y={106} size={72} />
    </svg>
  );
}

export function AgencyArt() {
  return (
    <svg viewBox="0 0 300 220" aria-hidden="true" className={useArt}>
      <path fill="#f6e3cd" d="M0 0h300v220H0z" />
      <circle cx="150" cy="122" r="92" fill="#f0d4b4" />
      <g stroke={INK} strokeWidth="4">
        <g transform="rotate(-13 150 260)">
          <g className="art-card-left">
            <rect x="62" y="56" width="92" height="124" rx="12" fill={AQUA} />
            <Code x={78} y={74} size={60} />
            <path d="M80 154h40" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
          </g>
        </g>
        <g transform="rotate(13 150 260)">
          <g className="art-card-right">
            <rect x="146" y="56" width="92" height="124" rx="12" fill={CORAL} />
            <Code x={162} y={74} size={60} />
            <path d="M164 154h40" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
          </g>
        </g>
        <rect x="102" y="46" width="96" height="132" rx="12" fill="#fff" />
        <Code x={117} y={64} size={66} />
        <path d="M120 153h46" stroke="var(--color-evergreen)" strokeWidth="7" strokeLinecap="round" />
      </g>
    </svg>
  );
}
