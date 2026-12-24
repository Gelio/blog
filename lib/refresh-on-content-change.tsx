"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Refreshes the page when the content changes. Meant for development only. */
export const RefreshOnContentChange = () => {
  const router = useRouter();

  useEffect(() => {
    let timeout: number | undefined;
    const events = new EventSource("/api/content-changes");
    events.onmessage = () => {
      // NOTE: multiple files change during a single processing
      window.clearTimeout(timeout);
      timeout = window.setTimeout(() => router.refresh(), 200);
    };

    return () => {
      window.clearTimeout(timeout);
      events.close();
    };
  }, [router]);

  return null;
};
