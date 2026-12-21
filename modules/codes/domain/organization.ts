export type LabelKind = "folder" | "tag";
export type CodeLabel = { id: string; kind: LabelKind; name: string };
export type CodeFilters = { q: string; folder: string; tag: string; status: "all" | "current" | "archived" };
export type CodeLabels = { folderId: string | null; folderName: string | null; tagIds: string[]; tagNames: string[] };

export const LABEL_MAX_LENGTH = 80;
export const SEARCH_MAX_LENGTH = 2048;

export function isLabelId(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export function labelName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.trim();
  return name.length > 0 && name.length <= LABEL_MAX_LENGTH && !/[\x00-\x1f\x7f]/.test(name) ? name : null;
}

export function parseCodeFilters(params: Record<string, string | string[] | undefined>): CodeFilters {
  return {
    q: typeof params.q === "string" ? params.q.trim().slice(0, SEARCH_MAX_LENGTH) : "",
    folder: isLabelId(params.folder) ? params.folder : "",
    tag: isLabelId(params.tag) ? params.tag : "",
    status: params.status === "archived" || params.status === "current" ? params.status : "all",
  };
}

export function filtersActive(filters: CodeFilters): boolean {
  return Boolean(filters.q || filters.folder || filters.tag || filters.status !== "all");
}
