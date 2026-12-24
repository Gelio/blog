"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

interface NavLinkProps {
  href: Route;
  className: string | undefined;
  children: ReactNode;
}

export const NavLink = ({ href, className, children }: NavLinkProps) => (
  <Link
    className={className}
    href={href}
    aria-current={usePathname() === href ? "page" : undefined}
  >
    {children}
  </Link>
);
