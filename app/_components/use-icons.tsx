/** Line icons for the "who it is for" cards, in the tortoise palette. */
const SHAPES = {
  menu: { main: "M10 6h28v36H10z", accent: "M10 6h28v9H10z", detail: "M16 23h16M16 29h16M16 35h9" },
  box: { main: "M7 17h34v25H7z", accent: "M12 7h24l5 10H7z", detail: "M24 7v18M31 35h5" },
  team: { main: "M6 15h36v26H6z", accent: "M17 7h14v8H17z", detail: "M6 27h13M29 27h13M19 23h10v8H19z" },
  sign: { main: "M6 39h12v4H6z", accent: "M12 8h28l-7 9 7 9H12z", detail: "M11 5v34" },
} as const;

export type UseIconName = keyof typeof SHAPES;

export function UseIcon({ name }: { name: UseIconName }) {
  const shape = SHAPES[name];
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true" className="flex-none" stroke="var(--color-ink)" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
      <path d={shape.main} fill="#fff" />
      <path d={shape.accent} fill="var(--color-aqua)" />
      <path d={shape.detail} fill="none" />
    </svg>
  );
}
