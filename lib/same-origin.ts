/**
 * Keeps other sites' pages off a route that spends money. A script can send any Origin, so the
 * real limits are the Vercel Firewall's rate limit and the AI Gateway key's monthly quota.
 */
export function fromThisSite(request: Request) {
  const origin = request.headers.get("origin");
  return (
    origin !== null &&
    URL.canParse(origin) &&
    new URL(origin).host === request.headers.get("host")
  );
}
