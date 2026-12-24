"use client";

import { toggleTheme } from "../../lib/theme.ts";
import { ThemeIcon } from "./icons.tsx";

export const ThemeToggle = ({ className }: { className: string }) => (
  <button
    type="button"
    className={className}
    onClick={toggleTheme}
    aria-label="Switch between light and dark theme"
  >
    <ThemeIcon />
  </button>
);
