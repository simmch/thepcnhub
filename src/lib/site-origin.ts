import { headers } from "next/headers";

function originFromHeaders(hostHeader: string | null, protoHeader: string | null, fallback: string) {
  const host = hostHeader?.split(",")[0]?.trim();
  if (!host) return fallback;
  const proto = (protoHeader?.split(",")[0]?.trim() || "http").replace(/:$/, "");
  return `${proto}://${host}`;
}

function envOrigin() {
  return process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";
}

export async function siteOrigin() {
  const headerList = await headers();
  return originFromHeaders(
    headerList.get("x-forwarded-host") ?? headerList.get("host"),
    headerList.get("x-forwarded-proto"),
    envOrigin(),
  );
}

export function siteOriginFromRequest(request: Request) {
  const url = new URL(request.url);
  return originFromHeaders(
    request.headers.get("x-forwarded-host") ?? request.headers.get("host"),
    request.headers.get("x-forwarded-proto"),
    envOrigin() || url.origin,
  );
}
