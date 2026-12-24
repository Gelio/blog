import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Layout } from "../components/Layout/Layout.tsx";
import { MatomoTracking } from "../lib/matomo.tsx";
import { RefreshOnContentChange } from "../lib/refresh-on-content-change.tsx";
import { getSiteURL, rssAlternate, siteName } from "../lib/site.ts";
import { applySavedThemeScript } from "../lib/theme.ts";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/schibsted-grotesk";
import "../styles/global.css";

export const metadata: Metadata = {
  metadataBase: getSiteURL(),
  title: { default: siteName, template: `%s | ${siteName}` },
  openGraph: { siteName, type: "website", locale: "en" },
  twitter: { card: "summary_large_image" },
  alternates: { types: rssAlternate },
};

const RootLayout = ({ children }: { children: ReactNode }) => (
  <html
    lang="en"
    // NOTE: the script below adds the theme before React hydrates
    suppressHydrationWarning
  >
    <head>
      <script dangerouslySetInnerHTML={{ __html: applySavedThemeScript }} />
    </head>
    <body>
      <Layout>{children}</Layout>
      <MatomoTracking />
      {process.env.NODE_ENV === "development" && <RefreshOnContentChange />}
    </body>
  </html>
);

export default RootLayout;
