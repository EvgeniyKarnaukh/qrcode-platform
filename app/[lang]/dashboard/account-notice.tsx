"use client";

import { useEffect } from "react";

/** Consume the redirect flags without a new navigation or losing other search parameters. */
export function AccountNotice({ message }: { message: string }) {
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("joined") !== "1" && url.searchParams.get("received") !== "1") return;
    if (url.searchParams.get("joined") === "1") url.searchParams.delete("joined");
    if (url.searchParams.get("received") === "1") url.searchParams.delete("received");
    window.history.replaceState(null, "", url);
  }, [message]);
  return <p role="status" data-testid="account-notice" className="mt-3 text-evergreen-deep">{message}</p>;
}
