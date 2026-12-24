import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Layout } from "../components/Layout/Layout.tsx";
import { MatomoTracking } from "../lib/matomo.tsx";
import { RefreshOnContentChange } from "../lib/refresh-on-content-change.tsx";
import { getSiteURL, siteName } from "../lib/site.ts";
import "../styles/global.css";

export const metadata: Metadata = {
  metadataBase: getSiteURL(),
  title: siteName,
  alternates: {
    types: {
      "application/rss+xml": [
        { title: "RSS Feed for gregroz.me", url: "/rss.xml" },
      ],
    },
  },
};

const RootLayout = ({ children }: { children: ReactNode }) => (
  <html lang="en">
    <body>
      <Layout>{children}</Layout>
      <MatomoTracking />
      {process.env.NODE_ENV === "development" && <RefreshOnContentChange />}
    </body>
  </html>
);

export default RootLayout;
