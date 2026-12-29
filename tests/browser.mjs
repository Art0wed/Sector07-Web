import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { preview } from 'vite'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const prefix = process.env.SITE_BASE || '/'
const dev = process.env.TEST_SITE_URL
const host = dev ? null : await preview({ preview: { port: 4191, host: '127.0.0.1', strictPort: true } })
const url = dev || 'http://127.0.0.1:4191' + prefix
const out = path.join('test-output', dev ? 'dev' : 'production')
await mkdir(out, { recursive: true })
const problems = []
let browser
try {
  browser = await chromium.launch({ channel: process.env.TEST_BROWSER || 'msedge', headless: true })
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } })
  page.setDefaultTimeout(7500)
  page.on('pageerror', (e) => problems.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400 && !r.url().includes('feed/news.json'))
      problems.push(r.status() + ' ' + r.url())
  })
  const at = (s) => page.locator(s)
  async function checkLayout(width) {
    const overflow = await page.evaluate(() => ({
      page: document.documentElement.scrollWidth - window.innerWidth,
      buttons: [...document.querySelectorAll('.actions a,nav a,.level-list button')]
        .filter((a) => {
          const label = a.querySelector('span')
          if (!label) return a.scrollWidth > a.clientWidth + 1
          // The angled decorative clip intentionally protrudes from the link box.
          const text = label.getBoundingClientRect(),
            box = a.getBoundingClientRect()
          return text.right > box.right || text.left < box.left || box.right > window.innerWidth
        })
        .map((a) => a.innerText),
    }))
    assert.deepEqual(
      overflow,
      { page: 0, buttons: [] },
      'width ' + width + ' ' + JSON.stringify(overflow),
    )
  }
  async function capture(name, fullPage = false) {
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: out + '/' + name + '.png', fullPage, animations: 'disabled' })
  }
  await page.goto(url)
  await at('.news-tile').first().waitFor()
  await page.evaluate(() =>
    Promise.all(
      [...document.images].map((img) => {
        img.loading = 'eager'
        return img.decode()
      }),
    ),
  )
  for (const [width, height] of [
    [1440, 900],
    [1920, 1080],
    [1366, 768],
    [1024, 768],
    [768, 1024],
    [681, 850],
    [430, 916],
    [390, 844],
    [360, 740],
    [320, 700],
  ]) {
    await page.setViewportSize({ width, height })
    await checkLayout(width)
    if ([1440, 390, 768, 320, 1366].includes(width)) await capture('home-' + width)
    if (width === 1440) await capture('full', true)
  }
  console.log('10 layouts and all images')
  await page.setViewportSize({ width: 390, height: 844 })
  await at('.menu-toggle').click()
  await at('nav a[href="#maps"]').click()
  assert.equal(await at('nav').isVisible(), false)
  await at('.arrows button').last().click()
  assert.equal(await at('.level-copy h3').textContent(), 'Бункер 07')
  await at('.level-list button').last().click()
  assert.equal(await at('.level-copy h3').textContent(), 'Полигон')
  await at('.arrows button').first().click()
  await at('summary').first().click()
  assert.equal(await at('details[open]').count(), 1)
  await at('.locale>button').click()
  await at('.languages button[lang="en"]').click()
  await at('.news-tile').filter({ hasText: 'Weapon skins' }).waitFor()
  await checkLayout(390)
  await page.reload()
  await at('html[lang="en"]').waitFor({ state: 'attached' })
  await at('.locale>button').click()
  await at('.languages button[lang="ru"]').click()
  await at('.news-tile').filter({ hasText: 'Обновление 20' }).click()
  await at('dialog[open]').waitFor()
  assert.ok(page.url().endsWith('#news/update-20'))
  await capture('article-mobile')
  await page.keyboard.press('Escape')
  await at('dialog').waitFor({ state: 'detached' })
  await page.goto(url + '#news/bunker-07')
  await page.reload()
  await at('dialog h2').filter({ hasText: 'Бункер 07' }).waitFor()
  await at('dialog .close').click()
  await at('dialog').waitFor({ state: 'detached' })
  console.log('Mobile menu, maps, FAQ, languages, deep links, Escape')
  await page.setViewportSize({ width: 1440, height: 900 })
  await at('.badge').click()
  await at('.actions a.yellow').focus()
  await page.keyboard.press('Enter')
  await at('dialog[open]').waitFor()
  await capture('download')
  const download = at('dialog .zip-link')
  if (await download.count()) {
    const href = await download.getAttribute('href')
    if (href.startsWith('/')) {
      assert.ok(dev)
      const res = await page.request.head(new URL(href, url).href)
      assert.equal(res.status(), 200)
      assert.ok(Number(res.headers()['content-length']) > 1000000)
      assert.ok(res.headers()['content-disposition'].startsWith('attachment'))
      console.log('Archive bytes', res.headers()['content-length'])
    } else assert.ok(href.startsWith('https://github.com/'))
  } else assert.ok(await at('dialog .notice').isVisible())
  await page.keyboard.press('Escape')
  await at('dialog').waitFor({ state: 'detached' })
  assert.ok(await at('.actions a.yellow').evaluate((a) => document.activeElement === a))
  await at('a[href="#gameplay"]').click()
  await page.waitForFunction(() => document.querySelector('video')?.currentTime > 0.1)
  await capture('video')
  await page.goBack()
  await at('dialog').waitFor({ state: 'detached' })
  console.log('Installation dialog, video playback and browser Back')
  await page.route('**/feed/news.json', (r) => r.fulfill({ status: 503, body: 'offline' }))
  await page.reload()
  await at('.news [role=alert]').waitFor()
  await page.unroute('**/feed/news.json')
  await at('.news button.inline').click()
  await at('.news-tile').first().waitFor()
  console.log('News retry after 503')
  assert.deepEqual(problems, [])
  console.log('PASS', url)
} finally {
  await browser?.close()
  await host?.close()
}
