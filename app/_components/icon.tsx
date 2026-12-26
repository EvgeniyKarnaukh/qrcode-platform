const paths = {
  "download": "M12 3v12m-5-5 5 5 5-5M4 20h16",
  "chevron-down": "m6 9 6 6 6-6",
  "chevron-left": "M15 5l-7 7 7 7",
  "check": "M5 12.5l4.5 4.5L19 7.5",
  "chevron-right": "m9 6 6 6-6 6",
  "search": "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm5 12 4.5 4.5",
  "folder": "M3 6h6l2 3h10v10H3z",
  "copy": "M9 9h11v11H9zM5 15H4V4h11v1",
  "edit": "M4 20l1-5L16 4l4 4L9 19z",
  "design": "M12 3a9 9 0 1 0 0 18c2 0 2-1.500 1.500-2.500-.6-1.500.5-2.500 2-2.500H18a3 3 0 0 0 3-3c0-5.500-4-10-9-10zM7.500 12h.01M9.500 7.500h.01M14.500 7.500h.01",
  "stats": "M5 20v-7M12 20V5M19 20v-11",
  "print": "M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z",
  "send": "M4 12h15m-6-6 6 6-6 6",
  "archive": "M3 4h18v5H3zM5 9v11h14V9M10 13h4",
  "link": "M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1",
  "save": "M4 4h13l3 3v13H4zM8 4v5h7V4M8 20v-6h8v6",
  "plus": "M12 5v14M5 12h14",
  "close": "M6 6l12 12M18 6 6 18",
} as const;

export type IconName = keyof typeof paths | "dots";

/** The shared compact-interface icons. Always pair with visible text except copy. */
export function Icon({ name, className = "" }: { name: IconName; className?: string }) {
  if (name === "dots") return <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"
    className={`size-5 shrink-0 ${className}`}>
    {[5, 12, 19].map(x => <circle key={x} cx={x} cy="12" r="1.7" />)}
  </svg>;
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`size-5 shrink-0 ${className}`}>
    <path d={paths[name]} />
  </svg>;
}
