"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { HomeMessages } from "@/messages/home";

const INK = "var(--color-ink)";

const MENUS: { id: "summer" | "winter" | "brunch"; ground: string; picture: ReactNode }[] = [
  {
    id: "summer",
    ground: "#ffd9cd",
    picture: (
      <>
        <circle cx="540" cy="86" r="21" fill="var(--color-coral)" />
        <path d="M470 88h50l-7 62h-36z" fill="#fff" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <path d="M474 110h42l-5 38h-32z" fill="#ffc64d" />
        <path d="M500 92l9-26" stroke="var(--color-evergreen)" strokeWidth="5" strokeLinecap="round" />
      </>
    ),
  },
  {
    id: "winter",
    ground: "var(--color-aqua-soft)",
    picture: (
      <>
        <g fill="#fff">
          <circle cx="438" cy="84" r="5" /><circle cx="456" cy="126" r="4" /><circle cx="550" cy="78" r="5" />
          <circle cx="560" cy="130" r="4" /><circle cx="532" cy="104" r="3" />
        </g>
        <path d="M462 112h70a35 35 0 0 1-70 0z" fill="var(--color-coral)" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <path d="M486 100q-7-8 0-15t0-15M508 100q-7-8 0-15t0-15" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
      </>
    ),
  },
  {
    id: "brunch",
    ground: "#f6e3cd",
    picture: (
      <>
        <ellipse cx="497" cy="118" rx="52" ry="27" fill="#fff" stroke={INK} strokeWidth="4" />
        <path d="M466 118c-3-17 18-22 29-15 14-7 36 0 31 15s-24 13-32 8c-12 5-26 3-28-8z" fill="#fff" stroke="var(--color-line)" strokeWidth="3" />
        <circle cx="494" cy="114" r="10" fill="#ffb52e" />
      </>
    ),
  },
];

/**
 * One printed table card, three menus. The menus change by themselves while the block is on screen, so there is a
 * pause button (WCAG 2.2.2). Choosing a menu also stops them, and nothing starts by itself with reduced motion.
 */
export function PrintOnce({ t }: { t: HomeMessages }) {
  const [now, setNow] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const [scanning, setScanning] = useState(false);
  const root = useRef<HTMLElement>(null);
  const touched = useRef(false);

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting && !touched.current && !calm.matches) setPlaying(true);
    }, { threshold: 0.3 });
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !visible) return;
    const scan = setTimeout(() => setScanning(true), 1_800);
    const change = setTimeout(() => { setScanning(false); setNow((value) => (value + 1) % MENUS.length); }, 2_800);
    return () => { clearTimeout(scan); clearTimeout(change); setScanning(false); };
  }, [playing, visible, now]);

  const choose = (index: number) => { touched.current = true; setPlaying(false); setNow(index); };
  const toggle = () => { touched.current = true; setPlaying(!playing); };

  return (
    <section ref={root} data-play data-testid="print-once" aria-labelledby="print-once-title"
      className="mx-auto grid max-w-[1200px] gap-8 px-5 py-14 md:px-8 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] lg:items-center lg:gap-[60px] lg:px-[60px] lg:py-24">
      <div className="flex min-w-0 flex-col gap-[18px]">
        <h2 id="print-once-title" className="font-display text-[32px] font-semibold leading-[1.08] tracking-[-.02em] text-balance lg:text-[44px]">{t.title}</h2>
        <p className="text-[17px] text-muted">{t.lead}</p>
        <div role="group" aria-label={t.opens} className="flex flex-wrap gap-2">
          {MENUS.map(({ id }, index) => (
            <button key={id} type="button" data-testid={`print-once-${id}`} aria-pressed={now === index} onClick={() => choose(index)}
              className="min-h-[46px] cursor-pointer rounded-full border border-line-strong bg-white px-[18px] font-medium text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white">
              {t.menus[id].name}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3.5">
          <button type="button" data-testid="print-once-play" data-playing={playing} aria-label={playing ? t.pause : t.play} onClick={toggle}
            className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-quiet text-ink hover:bg-line">
            <svg viewBox="0 0 18 18" aria-hidden="true" className="size-[18px]" fill="currentColor">
              <path d={playing ? "M4 2h3v14H4zM11 2h3v14h-3z" : "M4 2l12 7-12 7z"} />
            </svg>
          </button>
          <p className="min-w-0 text-base"><span className="block text-muted">{t.now}</span>
            <strong data-testid="print-once-address" className="font-semibold [overflow-wrap:anywhere]">yourcafe.com/{MENUS[now].id}</strong></p>
        </div>
      </div>
      <svg viewBox="0 0 640 430" role="img" aria-label={t.scene} className="block w-full overflow-visible">
        <circle cx="330" cy="205" r="195" fill="var(--color-evergreen-soft)" />
        <path d="M0 352h640v26a16 16 0 0 1-16 16H16a16 16 0 0 1-16-16z" fill="#e9c9a3" />
        <path d="M0 352h640v10H0z" fill="#f6e3cd" />
        <ellipse cx="170" cy="353" rx="126" ry="9" fill="#cda579" />
        <path d="M264 116l34 236h-28z" fill="#d6e4e1" />
        <path d="M76 116h188l12 236H64z" fill="#fff" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M74 158l2-42h188l2 42z" fill="var(--color-evergreen)" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <text x="170" y="145" textAnchor="middle" className="font-display font-semibold" fontSize="23" fill="#fff">{t.card}</text>
        <use href="#home-code" x="107" y="178" width="126" height="126" fill={INK} />
        <text x="170" y="333" textAnchor="middle" fontWeight="600" fontSize="15" fill={INK}>ltqr.net/CAFE7</text>
        {scanning ? <path className="art-beam" d="M97 194h146" stroke="var(--color-coral)" strokeWidth="5" strokeLinecap="round" /> : null}
        <g fill="none" stroke="var(--color-evergreen)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M292 236c22-44 52-60 86-56" strokeDasharray="1 11" />
          <path d="M371 169l13 12-15 9" />
        </g>
        <g className="art-rise">
          <rect x="402" y="30" width="190" height="352" rx="30" fill={INK} />
          <rect x="411" y="39" width="172" height="334" rx="22" fill="#fff" />
          {MENUS.map(({ id, ground, picture }, index) => {
            const { heading, first, second, third } = t.menus[id];
            return (
              <g key={id} className="art-menu" data-on={now === index}>
                <path d="M411 61a22 22 0 0 1 22-22h128a22 22 0 0 1 22 22v101H411z" fill={ground} />
                {picture}
                <text x="427" y="193" data-fit className="font-display font-semibold" fontSize={heading.length > 13 ? 15 : heading.length > 9 ? 17 : 21} fill={INK}>{heading}</text>
                {[first, second, third].map((dish, line) => (
                  <g key={dish}>
                    <text x="427" y={230 + line * 42} data-fit fontWeight="500" fontSize={dish.length > 13 ? 14 : 16} fill={INK}>{dish}</text>
                    <path d={`M427 ${242 + line * 42}h140`} stroke="var(--color-line)" strokeWidth="2" />
                  </g>
                ))}
              </g>
            );
          })}
          <rect x="472" y="47" width="50" height="9" rx="5" fill={INK} />
        </g>
      </svg>
    </section>
  );
}
