"use client";

import { type MouseEvent, useEffect, useState } from "react";

const labels = { idle: "Copy", copied: "Copied", failed: "Copy failed" };

/** Copies the code block that it is placed next to. */
export const CopyCodeButton = ({
  className,
}: {
  className: string | undefined;
}) => {
  const [status, setStatus] = useState<keyof typeof labels>("idle");

  useEffect(() => {
    if (status === "idle") {
      return;
    }
    const timeout = setTimeout(() => setStatus("idle"), 2000);
    return () => clearTimeout(timeout);
  }, [status]);

  const copy = async (event: MouseEvent<HTMLButtonElement>) => {
    const code =
      event.currentTarget.parentElement?.querySelector("pre")?.textContent;

    try {
      await navigator.clipboard.writeText(code ?? "");
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  };

  return (
    <button type="button" className={className} onClick={copy}>
      <span aria-live="polite">{labels[status]}</span>
      <span className="visually-hidden"> code</span>
    </button>
  );
};
