/** Public site origin for links in emails (e.g. https://apc.ua.edu). */
export function getPublicSiteUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");

  const host = process.env.WEBSITE_HOSTNAME?.trim();
  if (host) {
    const normalized = host.replace(/^https?:\/\//i, "").replace(/\/$/, "");
    return `https://${normalized}`;
  }

  return "https://apc.ua.edu";
}
