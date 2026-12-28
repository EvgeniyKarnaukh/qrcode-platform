import type { ReactNode } from "react";

/**
 * The brand tortoise, seen from above. Its shell is whatever QR picture it is
 * given, so it only surrounds the code and never changes a downloaded file.
 * Colours and motion live in globals.css; nothing moves with reduced motion.
 * Never put it on a payment page.
 */

type Mood = "calm" | "happy";

/* No padding inside the shell: every picture brings its own quiet zone (4 modules). Only a code with
   a text frame needs room, because its coloured corners would be cut by the round shell. */

/** 8 × 8 squares cover the code and leave one by one: the shell assembles. */
const TILES = Array.from({ length: 64 }, (_, index) => index);
const CONFETTI = [
  "left-[2%] top-[14%] bg-coral",
  "left-[12%] top-[2%] bg-ink",
  "left-[27%] top-[6%] bg-aqua",
  "right-[27%] top-[4%] bg-coral",
  "right-[11%] top-[1%] bg-aqua",
  "right-[1%] top-[13%] bg-ink",
  "left-[-1%] top-[46%] bg-ink",
  "right-[-1%] top-[50%] bg-coral",
];

export function Turtle({
  children,
  mood = "calm",
  assembleKey,
  framed = false,
  className = "",
}: {
  /** The code on the shell. */
  children: ReactNode;
  mood?: Mood;
  /** Set when a code has just been made; a new value plays the assembly again. */
  assembleKey?: string | number | null;
  /** The code has a text frame: keep it whole, clear of the round corners. */
  framed?: boolean;
  className?: string;
}) {
  const happy = mood === "happy";
  return (
    <div className={`turtle relative mx-auto w-full px-[7%] pt-[17%] pb-[8%] sm:px-[9%] ${className}`} data-testid="turtle" data-mood={mood}>
      <div className={`relative ${happy ? "turtle-hop" : ""}`}>
        <Head happy={happy} />
        <Flipper className="turtle-paddle-left left-[-10%] top-[2%] rotate-[38deg]" />
        <Flipper className="turtle-paddle-right right-[-10%] top-[2%] rotate-[-38deg]" />
        <Flipper className="bottom-[3%] left-[-9%] rotate-[-42deg]" />
        <Flipper className="right-[-9%] bottom-[3%] rotate-[42deg]" />
        <svg viewBox="0 0 32 34" aria-hidden="true" className="absolute top-[98.5%] left-1/2 w-[12%] -translate-x-1/2">
          <path d="M4 0h24L16 28z" fill="var(--color-aqua)" stroke="var(--color-aqua)" strokeWidth="6" strokeLinejoin="round" />
        </svg>
        <div data-testid="turtle-shell" className={`relative overflow-hidden rounded-[32px] border-[6px] border-ink bg-white sm:rounded-[36px] sm:border-[7px] ${framed ? "p-3" : ""}`}>
          {children}
          {assembleKey !== undefined && assembleKey !== null ? (
            <div key={assembleKey} aria-hidden="true" className="turtle-tiles pointer-events-none absolute inset-0 grid grid-cols-8">
              {TILES.map((tile) => (
                <span key={tile} style={{ animationDelay: `${(Math.floor(tile / 8) * 8 + ((tile * 5) % 8)) * 12}ms` }} />
              ))}
            </div>
          ) : null}
        </div>
      </div>
      {happy ? CONFETTI.map((spot) => <span key={spot} aria-hidden="true" className={`turtle-confetti absolute size-3 rounded-[3px] ${spot}`} />) : null}
    </div>
  );
}

function Flipper({ className }: { className: string }) {
  return <span aria-hidden="true" className={`absolute aspect-[80/46] w-[31%] rounded-[50%] bg-aqua ${className}`} />;
}

function Head({ happy }: { happy: boolean }) {
  return (
    <svg viewBox="0 0 84 86" aria-hidden="true" className="absolute bottom-full left-1/2 w-[33%] -translate-x-1/2 translate-y-[20%]">
      <rect width="84" height="100" rx="40" fill="var(--color-aqua)" />
      <g fill="var(--color-coral)">
        <ellipse cx="11" cy="38" rx="7" ry="5" />
        <ellipse cx="73" cy="38" rx="7" ry="5" />
      </g>
      {happy ? (
        <path d="M13 26q9-14 18 0M53 26q9-14 18 0M33 36q9 12 18 0" fill="none" stroke="var(--color-ink)" strokeWidth="5" strokeLinecap="round" />
      ) : (
        <g className="turtle-look">
          <g className="turtle-eyes" fill="var(--color-ink)">
            <ellipse cx="22" cy="25" rx="9.5" ry="10.5" />
            <ellipse cx="62" cy="25" rx="9.5" ry="10.5" />
            <circle cx="25" cy="21" r="3.5" fill="#fff" />
            <circle cx="65" cy="21" r="3.5" fill="#fff" />
          </g>
          <path d="M34 39q8 8 16 0" fill="none" stroke="var(--color-ink)" strokeWidth="4.5" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

/** A happy tortoise for thank-you pages that have no single code to show. */
export function HappyTurtle() {
  return (
    <div aria-hidden="true" className="w-[220px] max-w-full">
      <Turtle mood="happy">
        <svg viewBox="0 0 25 25" className="block h-auto w-full">
          <path
            fill="var(--color-ink)"
            d="M2 2h9v9H2zm1.5 1.5v6h6v-6zM14 2h9v9h-9zm1.5 1.5v6h6v-6zM2 14h9v9H2zm1.5 1.5v6h6v-6zM14 14h4v4h-4zM19 19h4v4h-4zM19 14h4v2h-4zM14 21h3v2h-3z"
          />
          <path fill="var(--color-coral)" d="M5 5h3v3H5zM17 5h3v3h-3zM5 17h3v3H5z" />
        </svg>
      </Turtle>
    </div>
  );
}
