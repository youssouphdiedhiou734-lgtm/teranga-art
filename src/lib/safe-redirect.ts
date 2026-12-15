/** N'autorise que les chemins internes (« /compte »), jamais « //site.com » ni une URL absolue. */
export function safeRedirect(value: unknown, fallback = "/compte") {
  const v = typeof value === "string" ? value : "";
  return v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/\\") ? v : fallback;
}
