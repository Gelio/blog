export const siteName = "Greg Rozdzialik";

type SiteEnvironment = Partial<
  Record<"VERCEL_ENV" | "VERCEL_URL", string | undefined>
>;

/** @see https://vercel.com/docs/environment-variables/system-environment-variables */
export const getSiteURL = (
  env: SiteEnvironment = process.env as SiteEnvironment,
): URL => {
  if (env.VERCEL_ENV === "production") {
    return new URL("https://www.gregroz.me");
  }

  return new URL(
    env.VERCEL_URL ? `https://${env.VERCEL_URL}` : "http://localhost:3000",
  );
};
