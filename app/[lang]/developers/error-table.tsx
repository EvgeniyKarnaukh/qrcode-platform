import { errorRows } from "./error-rows";
import { API_ERRORS } from "@/modules/api";

/** Derived from the same source the route handlers use; no copied list to become stale. */
export function ErrorTable({ status, code }: { status: string; code: string }) {
  return <table data-testid="api-error-table" className="w-full table-fixed text-left text-[15px]">
    <thead><tr className="border-b border-line"><th scope="col" className="w-[30%] py-3">{status}</th><th scope="col" className="py-3">{code}</th></tr></thead>
    <tbody>{errorRows(API_ERRORS).map(({ code: name, status: httpStatus }) =>
      <tr key={name} className="border-b border-line"><td className="py-3 tabular-nums">{httpStatus}</td><td className="py-3 font-mono [overflow-wrap:anywhere]">{name}</td></tr>
    )}</tbody>
  </table>;
}
