// npm test: runs both functions against a local Blobs server.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { BlobsServer } from '@netlify/blobs/server'
const server = new BlobsServer({ directory: mkdtempSync('/tmp/blobs-'), token: 't', port: 0 })
const { port } = await server.start()
process.env.NETLIFY_BLOBS_CONTEXT = Buffer.from(JSON.stringify({ edgeURL: `http://localhost:${port}`, uncachedEdgeURL: `http://localhost:${port}`, token: 't', siteID: 's' })).toString('base64')
const api = (await import('./netlify/functions/api.mts')).default, go = (await import('./netlify/functions/go.mts')).default
const call = async (method, body, key = 'correct horse', q = '') => { const r = await api(new Request('https://x.test/api/links' + q, { method, headers: key ? { 'x-key': key } : {}, body: body && JSON.stringify(body) })); return [r.status, await r.json()] }
const hit = async slug => { const r = await go(new Request('https://x.test/' + slug), { params: { slug } }); return [r.status, r.headers.get('location')] }
test('shortener', async () => {
  assert.equal((await hit('H'))[0], 302); assert.match((await hit('h'))[1], /hushfield-test\.apk$/)
  assert.deepEqual(await call('GET', null, ''), [200, { ready: false }])
  assert.equal((await call('POST', { url: 'https://a.co' }))[0], 409)
  assert.equal((await call('POST', {}, 'short', '?claim'))[0], 400)
  assert.equal((await call('POST', {}, 'correct horse', '?claim'))[0], 200)
  assert.equal((await call('POST', {}, 'someone else', '?claim'))[0], 401)
  assert.equal((await call('POST', { url: 'https://a.co' }, 'wrong wrong'))[0], 401)
  assert.deepEqual(await call('POST', { url: 'example.com/x', slug: 'Ab' }), [200, { slug: 'ab', url: 'https://example.com/x' }])
  assert.deepEqual(await hit('ab'), [302, 'https://example.com/x'])
  for (const url of ['javascript:alert(1)', 'data:text/html,x', 'nope', 'https://u:p@a.co']) assert.equal((await call('POST', { url }))[0], 400, url)
  for (const slug of ['ab', 'h', 'api']) assert.equal((await call('POST', { url: 'https://a.co', slug }))[0], 409, slug)
  assert.equal((await call('POST', { url: 'https://a.co', slug: '../x' }))[0], 400)
  const [, r] = await call('POST', { url: 'https://a.co' }); assert.equal((await hit(r.slug))[1], 'https://a.co/')
  assert.equal((await call('GET'))[1].links.length, 6)
  await call('DELETE', { slug: 'ab' }); assert.equal((await hit('ab'))[0], 404)
  await server.stop()
})
