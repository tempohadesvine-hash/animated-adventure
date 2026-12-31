import type { Config } from '@netlify/functions'
import { getStore } from '@netlify/blobs'
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { BUILT_IN, RESERVED, SLUG, cleanUrl } from '../../lib/links.mts'

const say = (status: number, body: object) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } })
const hash = (key: string, salt: string) => scryptSync(key, salt, 32)

export default async (req: Request) => {
  const links = getStore({ name: 'links', consistency: 'strong' }), owner = getStore({ name: 'owner', consistency: 'strong' })
  const saved = await owner.get('key', { type: 'json' }) as { salt: string, hash: string } | null
  if (req.method === 'GET' && !req.headers.get('x-key')) return say(200, { ready: !!saved })
  const key = req.headers.get('x-key') || ''
  if (!saved) {
    // The first passphrase sent becomes the owner's. onlyIfNew stops a second one replacing it.
    if (req.method !== 'POST' || !new URL(req.url).searchParams.has('claim')) return say(409, { error: 'Choose a passphrase first.' })
    if (key.length < 10 || key.length > 200) return say(400, { error: 'Use at least 10 characters.' })
    const salt = randomBytes(16).toString('hex')
    const { modified } = await owner.setJSON('key', { salt, hash: hash(key, salt).toString('hex') }, { onlyIfNew: true })
    return modified ? say(200, { ready: true }) : say(409, { error: 'A passphrase is already set.' })
  }
  if (key.length > 200 || !timingSafeEqual(hash(key, saved.salt), Buffer.from(saved.hash, 'hex'))) return say(401, { error: 'Wrong passphrase.' })
  if (req.method === 'GET') {
    const { blobs } = await links.list()
    const mine = await Promise.all(blobs.map(async b => ({ slug: b.key, url: await links.get(b.key) })))
    return say(200, { links: [...mine.filter(l => l.url), ...Object.entries(BUILT_IN).map(([slug, url]) => ({ slug, url, fixed: true }))] })
  }
  const body = await req.json().catch(() => ({})) as { slug?: string, url?: string }
  let slug = String(body.slug || '').trim().toLowerCase()
  if (req.method === 'DELETE') { if (!SLUG.test(slug)) return say(400, { error: 'No such link.' }); await links.delete(slug); return say(200, { ok: true }) }
  const url = cleanUrl(body.url)
  if (!url) return say(400, { error: "That doesn't look like a web address." })
  const made = !slug
  if (made) slug = [...randomBytes(4)].map(b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('')
  if (!SLUG.test(slug)) return say(400, { error: 'Use letters, numbers and dashes for the short name.' })
  if (BUILT_IN[slug] || RESERVED.includes(slug)) return say(409, { error: 'That short name is taken.' })
  const { modified } = await links.set(slug, url, { onlyIfNew: true })
  return modified ? say(200, { slug, url }) : say(409, { error: made ? 'Try again.' : 'That short name is taken. Delete it first to reuse it.' })
}
export const config: Config = { path: '/api/links', method: ['GET', 'POST', 'DELETE'], rateLimit: { action: 'rate_limit', aggregateBy: ['ip', 'domain'], windowSize: 60, windowLimit: 30 } }
