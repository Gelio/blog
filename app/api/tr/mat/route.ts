import { matomoEncodedQueryParamName } from "../../../../lib/matomo-params.ts";

const proxyDeobfuscatedQueryParamsToMatomo = async (request: Request) => {
  const encodedSearchParams = new URL(request.url).searchParams.get(
    matomoEncodedQueryParamName,
  );
  if (!encodedSearchParams) {
    return Response.json(
      { error: `Missing query parameter ${matomoEncodedQueryParamName}` },
      { status: 400 },
    );
  }

  const trackingUrl = new URL("/matomo.php", process.env.MATOMO_ORIGIN);
  try {
    trackingUrl.search = atob(encodedSearchParams);
  } catch {
    return Response.json(
      { error: `Invalid query parameter ${matomoEncodedQueryParamName}` },
      { status: 400 },
    );
  }

  const response = await fetch(trackingUrl, {
    method: request.method,
    redirect: "manual",
  });

  // NOTE: do not forward all headers. `fetch` already decompressed the body, so
  // `content-encoding` would be incorrect.
  return new Response(response.body, {
    status: response.status,
    headers: {
      "content-type":
        response.headers.get("content-type") ?? "application/octet-stream",
    },
  });
};

export {
  proxyDeobfuscatedQueryParamsToMatomo as GET,
  proxyDeobfuscatedQueryParamsToMatomo as POST,
};
