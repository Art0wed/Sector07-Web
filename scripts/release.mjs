import { existsSync, readFileSync } from 'node:fs'
import { verify, createPublicKey } from 'node:crypto'
import { join } from 'node:path'

const version = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/
export function settings(env) {
  const base = env.SITE_BASE || '/'
  if (!/^\/(?:[a-zA-Z0-9._-]+\/)*$/.test(base) || base.split('/').some((s) => s === '.' || s === '..')) {
    throw Error('SITE_BASE должен быть путём со слешем в начале и конце')
  }
  const owner = env.GITHUB_OWNER
  const releases =
    env.RELEASES_BASE ||
    (owner ? 'https://github.com/' + owner + '/Sector07-Releases/releases/download' : '')
  if (releases && !/^https:\/\/github\.com\/[\w-]+\/[\w.-]+\/releases\/download$/.test(releases)) {
    throw Error('Неверный RELEASES_BASE')
  }
  return { base, releases }
}
export function checkManifest(data, signature, key, releases) {
  const pub = createPublicKey(key)
  if (
    pub.asymmetricKeyType !== 'ed25519' ||
    !verify(null, data, pub, Buffer.from(signature, 'base64'))
  ) {
    throw Error('Подпись stable.json не прошла проверку')
  }
  const m = JSON.parse(data.toString('utf8'))
  function asset(link, suffix) {
    if (!releases || typeof link !== 'string' || !link.startsWith(releases + '/')) return false
    const [tag, file, ...rest] = link.slice(releases.length + 1).split('/')
    return !rest.length && /^[\w-][\w.-]*$/.test(tag) && /^[\w-][\w.-]+$/.test(file) && suffix.test(file)
  }
  if (
    m.schema !== 1 ||
    m.platform !== 'windows-x86_64' ||
    !version.test(m.version) ||
    !asset(m.game?.url, /\.zip$/i) ||
    m.game.exe !== 'Sector07.exe' ||
    !Number.isSafeInteger(m.game.bytes) ||
    m.game.bytes < 1 ||
    !/^[a-f0-9]{64}$/i.test(m.game.sha256) ||
    (m.launcher && (!version.test(m.launcher.version) || !asset(m.launcher.url, /\.(exe|msi)$/i)))
  ) {
    throw Error('Некорректные данные выпуска или адрес загрузки')
  }
  return m
}
export function readRelease(dir, releases) {
  const path = join(dir, 'public/feed/stable.json')
  if (!existsSync(path) && !existsSync(path + '.sig')) return null
  return checkManifest(
    readFileSync(path),
    readFileSync(path + '.sig', 'utf8'),
    readFileSync(join(dir, 'release-public.pem')),
    releases,
  )
}
