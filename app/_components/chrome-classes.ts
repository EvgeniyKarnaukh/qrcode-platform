export const navLinkClass = "px-2 py-2 text-[15px] font-medium text-ink no-underline hover:text-evergreen sm:px-3 sm:py-2.5 sm:text-base";

export const buttonPrimary =
  "inline-flex min-h-13 cursor-pointer items-center justify-center rounded-control bg-evergreen px-6 py-2 text-center font-semibold text-white no-underline hover:bg-evergreen-deep disabled:cursor-not-allowed disabled:opacity-50";
export const buttonSecondary =
  "inline-flex min-h-12 cursor-pointer items-center justify-center rounded-control border border-line-strong bg-surface px-5 py-2 text-center font-medium text-ink no-underline hover:border-ink disabled:cursor-not-allowed disabled:opacity-50";
/** The h1 of a public page; narrow pages (sign in, report, not found) use the smaller one. */
export const pageHeading = "font-display text-[38px] font-semibold leading-[1.08] tracking-[-.02em] text-balance [overflow-wrap:anywhere] sm:text-[56px]";
export const narrowHeading = "font-display text-[38px] font-semibold leading-[1.08] tracking-[-.02em] text-balance [overflow-wrap:anywhere] sm:text-[44px]";
export const inputClass =
  "min-h-14 w-full rounded-control border border-line-strong bg-surface px-4 text-[17px] text-ink placeholder:text-muted aria-[invalid=true]:border-2 aria-[invalid=true]:border-alert";

/** A link that stands alone or in a list: always coloured and underlined, so it never looks like plain text. */
export const textLinkClass =
  "font-medium text-evergreen-deep underline decoration-line-strong underline-offset-4 hover:decoration-evergreen-deep";

/** Standalone compact action; pair with an icon or a navigation chevron. */
export const quietLinkClass =
  "inline-flex min-h-11 cursor-pointer items-center gap-[7px] text-[15px] font-medium text-ink-soft no-underline hover:text-evergreen active:text-evergreen disabled:cursor-not-allowed disabled:opacity-50 [&>svg]:size-[18px] [&>svg]:text-muted";

const accountButton = "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-control px-[22px] py-2 text-center text-base font-semibold leading-5 no-underline disabled:cursor-not-allowed disabled:opacity-50";
export const accountPrimary = `${accountButton} bg-evergreen text-white hover:bg-evergreen-deep`;
export const accountQuiet = `${accountButton} bg-quiet text-ink hover:bg-line`;
export const accountDanger = `${accountButton} bg-alert text-white hover:bg-[#873517]`;
export const accountHeading = "font-display text-[36px] font-semibold leading-[1.08] tracking-[-.02em] [overflow-wrap:anywhere] sm:text-[40px]";
export const accountSheetHeading = "font-display text-[25px] font-semibold leading-[1.08] tracking-[-.02em] [overflow-wrap:anywhere]";
export const accountField = "h-14 w-full min-w-0 rounded-control border-[1.5px] border-line-strong bg-white px-4 text-[17px] text-ink placeholder:text-muted";

/** The two buttons at the end of a sheet, side by side; long words wrap. */
export const accountPair = "grid grid-cols-2 gap-2.5 [&>button]:min-w-0 [&>button]:px-3 [&>button]:[overflow-wrap:anywhere]";
