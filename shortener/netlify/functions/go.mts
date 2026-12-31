import type { Config, Context } from '@netlify/functions'
import { getStore } from '@netlify/blobs'
import { BUILT_IN, SLUG } from '../../lib/links.mts'

export default async (_req: Request, context: Context) => {
  const slug = (context.params.slug || '').toLowerCase()
  const to = SLUG.test(slug) ? BUILT_IN[slug] ?? await getStore({ name: 'links', consistency: 'strong' }).get(slug) : null
  if (to) return new Response(null, { status: 302, headers: { location: to, 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' } })
  return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>No such link</title><body style="font:18px system-ui;padding:10vw"><h1>No such link</h1><p>Check the spelling and try again.</p>', { status: 404, headers: { 'content-type': 'text/html; charset=utf-8' } })
}
export const config: Config = { path: '/:slug', method: 'GET', preferStatic: true }
