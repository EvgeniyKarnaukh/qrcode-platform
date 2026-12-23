/**
 * Static imports with relative paths, not defineMessages: the redirect Worker bundles this file
 * and has no "@/" alias, and a scan must not wait for a lazy chunk.
 */
import type { Locale } from "../../modules/i18n/index.ts";
import en from "./en.ts";
import de from "./de.ts";
import fr from "./fr.ts";
import es from "./es.ts";
import it from "./it.ts";
import pt from "./pt.ts";
import nl from "./nl.ts";
import pl from "./pl.ts";
import uk from "./uk.ts";
import tr from "./tr.ts";

export type ScanPageMessages = typeof en;
const scanPages: Record<Locale, ScanPageMessages> = { en, de, fr, es, it, pt, nl, pl, uk, tr };
export default scanPages;
