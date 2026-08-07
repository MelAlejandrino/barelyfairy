/** Hero colophon — [term, value] pairs, rendered as a <dl>. */
export const madeWith: [string, string][] = [
  ["Studio", "Philippines"],
  ["Method", "Hand crochet"],
  ["Batch", "One"],
  ["Orders", "By message"],
];

export const FB_LINK = "https://facebook.com/barelyfairy";

/**
 * Canonical origin. Single source for metadataBase, robots and the sitemap —
 * they had drifted onto two different hosts (`.vercel.app` vs `.vercel.com`),
 * which pointed every OG image at a domain that does not exist and declared a
 * sitemap crawlers would reject as off-host.
 */
export const SITE_URL = "https://barelyfairy.vercel.app";
