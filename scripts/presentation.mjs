import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
export function presentation(dir) {
  const appearance = JSON.parse(readFileSync(join(dir, 'public/feed/appearance.json'), 'utf8'))
  if (appearance.schema !== 1) throw Error('Неверная версия оформления')
  for (const item of [appearance.site, appearance.launcher]) {
    const color = (x) => typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x)
    const field = (x, n) => typeof x === 'string' && Array.from(x).length <= n
    if (
      !item ||
      !color(item.accent) ||
      !color(item.background) ||
      typeof item.angled !== 'boolean' ||
      !Number.isInteger(item.brightness) ||
      item.brightness < 30 ||
      item.brightness > 125 ||
      !field(item.tagline, 65) ||
      !item.tagline.trim() ||
      !field(item.banner, 100) ||
      !field(item.button, 20) ||
      !item.button.trim() ||
      !/^media\/[\w-]+\.(webp|png|jpg)$/.test(item.cover) ||
      !statSync(join(dir, 'public', item.cover)).size
    )
      throw Error('Проверь оформление в Sector 07 Studio')
  }
  return appearance.site
}
