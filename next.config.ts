import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  typedRoutes: true,
  agentRules: false,
  redirects: async () => [
    {
      // NOTE: the blog used to be served under the `/en` prefix, too
      source: "/en/:path*",
      destination: "/:path*",
      permanent: true,
    },
  ],
  rewrites: async () => [
    {
      // Proxy Matomo requests in an attempt to work around ad blockers
      source: "/tr/mat.js",
      destination: `${process.env.MATOMO_ORIGIN}/matomo.js`,
    },
  ],
};

export default nextConfig;
