import { readFileSync, statSync } from 'node:fs'
import { parseNews } from '../src/feed.js'

const media = new Set([
  'mark.svg',
  'media/hero.webp',
  'media/gameplay.mp4',
  'media/demolition.webp',
  'media/customs.webp',
  'media/bunker.webp',
  'media/range.webp',
  'media/team.webp',
  'fonts/russo.ttf',
  'fonts/oswald.ttf',
])
for (const name of ['news', 'news.en']) {
  const items = parseNews(JSON.parse(readFileSync('public/feed/' + name + '.json', 'utf8')))
  for (const item of items) media.add(item.image)
  console.log(name, items.length)
}
for (const file of media) {
  if (!statSync('public/' + file).size) throw Error(file)
}
console.log('Assets OK', media.size)
