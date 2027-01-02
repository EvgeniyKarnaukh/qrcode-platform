const paths = {
  "book": "M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11",
  "calendar": "M4 5h16v16H4zM8 3v4m8-4v4M4 10h16",
  "warning": "M12 4l9 16H3zM12 10v4M12 17h.01",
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
  "card": "M6 5h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM3 10h18",
  "briefcase": "M5.500 8h13A2.500 2.500 0 0 1 21 10.500v7a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 17.500v-7A2.500 2.500 0 0 1 5.500 8zM9 8V5.500A1.500 1.500 0 0 1 10.500 4h3A1.500 1.500 0 0 1 15 5.500V8",
  "people": "M9 5a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM3 20c0-3.500 2.500-5.500 6-5.500s6 2 6 5.500M16 5.300a3.500 3.500 0 0 1 0 6.400M18 14.800c2 .8 3 2.600 3 5.200",
  "globe": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3.500 6 3.500 9s-.5 6-3.500 9c-3-3-3.500-6-3.500-9s.5-6 3.500-9z",
  "code": "M8 7l-5 5 5 5M16 7l5 5-5 5",
  "receipt": "M5 3h14v18l-3.500-2-3.500 2-3.500-2L5 21zM9 8h6M9 12h6",
  "language": "M4 6h10M9 4v2M12 6c-1 4-4 7-8 8.500M6.500 9.500c1.500 2.500 3.500 4 6 5M12.500 20l4-9 4 9M14 17h5",
  "sign-out": "M10 4H5v16h5M15 8l4 4-4 4M19 12H9",
  "menu": "M4 7h16M4 12h16M4 17h16",
  "user": "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.500 20.500c.5-4 3.500-6 7.500-6s7 2 7.500 6",
  "tag": "M3 4h8l10 10-7 7L3 11zM7.500 8h.01",
  "help": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.300-1 .8-1 1.700M12 17h.01",
  "shield": "M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5",
  "restaurant": "M7 3v7a2.500 2.500 0 0 0 5 0V3M9.500 12.500V21M17 21v-7h-2.500V7c0-2.500 1-4 2.500-4z",
  "box": "M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10",
  "flag": "M6 21V4h12l-3 4 3 4H6",
  "minus": "M7 12h10",
  "start": "M7 4l12 8-12 8z",
  "stack": "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5",
  "phone": "M6 3h3l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z",
  "chat": "M6 5h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4 3.500V17H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z",
  "megaphone": "M4 10v4h3l8 4V6l-8 4zM8 14l1.500 5M18.500 9.500a4 4 0 0 1 0 5",
  "mail": "M6 5h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM4 7.500l8 6 8-6",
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
