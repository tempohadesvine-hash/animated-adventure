// Links that always work, even before the owner page is set up.
const gh = 'https://github.com/tempohadesvine-hash/animated-adventure/releases'
export const BUILT_IN: Record<string, string> = {
  h: `${gh}/download/hushfield-test/hushfield-test.apk`,
  hush: `${gh}/tag/hushfield-test`,
  c: `${gh}/download/catalog-test/catalog-test.apk`,
  cat: 'https://raw.githack.com/tempohadesvine-hash/animated-adventure/main/catalog.html',
}
export const SLUG = /^[a-z0-9][a-z0-9-]{0,39}$/
export const RESERVED = ['api', 'index']
export function cleanUrl(s: unknown): string | null {
  if (typeof s !== 'string' || s.length > 2000) return null
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s.trim()) ? s.trim() : `https://${s.trim()}`)
    return ['https:', 'http:'].includes(u.protocol) && u.hostname.includes('.') && !u.username && !u.password ? u.href : null
  } catch { return null }
}
