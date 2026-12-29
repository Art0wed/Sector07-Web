import test from 'node:test'
import assert from 'node:assert/strict'
import { generateKeyPairSync, sign } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { parseNews } from '../src/feed.js'
import { checkManifest, settings } from '../scripts/release.mjs'

const root = 'https://github.com/example/Sector07-Releases/releases/download'
const { privateKey, publicKey } = generateKeyPairSync('ed25519')
const key = publicKey.export({ format: 'pem', type: 'spki' })
const valid = {
  schema: 1,
  version: '0.20.0',
  platform: 'windows-x86_64',
  game: { url: root + '/v0.20.0/Sector.zip', exe: 'Sector07.exe', bytes: 8, sha256: 'f'.repeat(64) },
  launcher: { url: root + '/launcher-0.1.0/Launcher.msi', version: '0.1.0' },
}
const encode = (obj) => Buffer.from(JSON.stringify(obj))
const sig = (b) => sign(null, b, privateKey).toString('base64')
const check = (obj) => checkManifest(encode(obj), sig(encode(obj)), key, root)

test('Both feeds have the same news IDs and URLs', () => {
  const read = (s) =>
    parseNews(JSON.parse(readFileSync('public/feed/' + s + '.json', 'utf8'))).map((a) => a.url)
  assert.deepEqual(read('news'), read('news.en'))
})
test('Invalid article data is rejected', () => {
  const entry = JSON.parse(readFileSync('public/feed/news.json', 'utf8')).items[0]
  for (const field of [
    { url: 'javascript:void(0)' },
    { image: '../x.png' },
    { id: '/' },
    { date: '2026-02-31' },
    { title: '' },
  ])
    assert.throws(() => parseNews({ schema: 1, items: [{ ...entry, ...field }] }))
  assert.throws(() => parseNews({ schema: 1, items: [entry, entry] }))
})
test('Site base and configured release repository', () => {
  assert.deepEqual(settings({ SITE_BASE: '/test/', GITHUB_OWNER: 'example' }), {
    releases: root,
    base: '/test/',
  })
  for (const base of ['//host/', '/a/../', 'file:', 'test'])
    assert.throws(() => settings({ SITE_BASE: base }))
})
test('Accept a signed manifest with or without a launcher', () => {
  assert.deepEqual(check(valid), valid)
  const { launcher, ...gameOnly } = valid
  assert.deepEqual(check(gameOnly), gameOnly)
})
test('Signature is checked against the exact file bytes', () => {
  assert.throws(() =>
    checkManifest(encode({ ...valid, version: '1.0.0' }), sig(encode(valid)), key, root),
  )
})
test('Disallow unexpected release paths and payloads', () => {
  for (const data of [
    { url: root + '/a/../file.zip' },
    { url: 'https://example.com/file.zip' },
    { url: root + '/tag/file.exe' },
    { url: root + '/tag/../file.zip' },
    { sha256: '00' },
    { exe: 'cmd.exe' },
    { bytes: 0 },
  ])
    assert.throws(() => check({ ...valid, game: { ...valid.game, ...data } }))
  assert.throws(() => check({ ...valid, launcher: { ...valid.launcher, url: root + '/tag/file.zip' } }))
})
