import { useEffect, useState } from 'react'
import { parseNews } from './feed'
import './studio.css'

type Theme = {
  accent: string
  background: string
  brightness: number
  tagline: string
  banner: string
  button: string
  cover: string
  angled: boolean
}
type Article = {
  id: string
  title: string
  summary: string
  body: string
  date: string
  image: string
  url: string
}
type Feed = { schema: number; items: Article[] }
type Data = { look: { schema: number; site: Theme; launcher: Theme }; news: Feed; english: Feed }
const base = import.meta.env.BASE_URL
async function load(): Promise<Data> {
  const [look, news, english] = await Promise.all(
    ['appearance', 'news', 'news.en'].map(async (name) => {
      const r = await fetch(base + 'feed/' + name + '.json', { cache: 'no-store' })
      if (!r.ok) throw Error(name)
      return r.json()
    }),
  )
  parseNews(news)
  parseNews(english)
  if (
    news.items.length !== english.items.length ||
    news.items.some((a: Article, i: number) => a.id !== english.items[i].id)
  )
    throw Error('translation')
  return { look, news, english }
}
export function Studio() {
  const [original, init] = useState<Data>(),
    [data, set] = useState<Data>()
  const [status, msg] = useState('Загрузка…'),
    [tab, select] = useState<'site' | 'launcher' | 'news'>('site')
  const [index, pick] = useState(0),
    [language, lang] = useState<'news' | 'english'>('news')
  useEffect(() => {
    load()
      .then((d) => {
        init(d)
        set(structuredClone(d))
        msg('')
      })
      .catch(() => msg('Не удалось получить обе ленты. Обновите страницу.'))
  }, [])
  if (!data)
    return (
      <main className="studio">
        <p>{status}</p>
        <a href={base}>На сайт</a>
      </main>
    )
  const theme = data.look[tab === 'launcher' ? 'launcher' : 'site'],
    a = data[language].items[index]
  function update() {
    set({ ...data! })
    msg('Есть несохранённые изменения')
  }
  function save() {
    try {
      parseNews(data!.news)
      parseNews(data!.english)
      const file = new Blob([JSON.stringify({ schema: 1, original, edited: data })], {
        type: 'application/json',
      })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(file)
      link.download = 'Sector07-Studio.json'
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 30000)
      msg('В Studio откройте Настройки → Импорт с сайта → выберите скачанный JSON.')
    } catch {
      msg('Проверьте даты и заполните все поля новостей RU и EN.')
    }
  }
  const covers = [
    ...new Set(
      ['hero', 'team', 'skins', 'bunker', 'range', 'demolition', 'customs']
        .map((n) => 'media/' + n + '.webp')
        .concat(
          data.look.site.cover,
          data.look.launcher.cover,
          ...data.news.items.map((n) => n.image),
          ...data.english.items.map((n) => n.image),
        ),
    ),
  ]
  return (
    <main className="studio">
      <a href={base}>← SECTOR 07</a>
      <h1>Studio</h1>
      <p>Локальный черновик. Публикация через приложение Studio с доступом к GitHub.</p>
      <nav>
        {(['site', 'launcher', 'news'] as const).map((id, i) => (
          <button key={id} aria-pressed={tab === id} onClick={() => select(id)}>
            {['Сайт', 'Лаунчер', 'Новости'][i]}
          </button>
        ))}
      </nav>
      <div className="editGrid">
        <section>
          {tab === 'news' ? (
            <>
              <button
                onClick={() => {
                  const id = 'post-' + Date.now().toString(36)
                  const post = {
                    id,
                    title: 'Новая статья',
                    summary: 'Описание',
                    body: 'Текст',
                    url: '#news/' + id,
                    date: new Date().toISOString().slice(0, 10),
                    image: theme.cover,
                  }
                  data.news.items.unshift(post)
                  data.english.items.unshift({
                    ...post,
                    title: 'New post',
                    summary: 'Summary',
                    body: 'Text',
                  })
                  pick(0)
                  lang('news')
                  update()
                }}
              >
                + Новость RU / EN
              </button>
              <label>
                Статья
                <select value={index} onChange={(e) => pick(+e.target.value)}>
                  {data[language].items.map((n, i) => (
                    <option value={i} key={n.id}>
                      {n.title}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Язык
                <select
                  value={language}
                  onChange={(e) => lang(e.target.value === 'news' ? 'news' : 'english')}
                >
                  <option value="news">Русский</option>
                  <option value="english">English</option>
                </select>
              </label>
              {a && (
                <>
                  <label>
                    Дата
                    <input
                      type="date"
                      value={a.date}
                      onChange={(e) => {
                        data.news.items[index].date = data.english.items[index].date = e.target.value
                        update()
                      }}
                    />
                  </label>
                  {(['title', 'summary', 'body'] as const).map((k, i) => (
                    <label key={k}>
                      {['Заголовок', 'Описание', 'Текст'][i]}
                      <textarea
                        rows={i === 2 ? 5 : 2}
                        maxLength={[65, 180, 16000][i]}
                        value={a[k]}
                        onChange={(e) => {
                          a[k] = e.target.value
                          update()
                        }}
                      />
                    </label>
                  ))}
                </>
              )}
            </>
          ) : (
            <>
              {(['tagline', 'banner', 'button', 'accent', 'background', 'brightness'] as const).map(
                (k, i) => (
                  <label key={k}>
                    {['Подзаголовок', 'Баннер', 'Кнопка', 'Акцент', 'Фон', 'Яркость'][i]}
                    <input
                      type={i === 5 ? 'range' : i >= 3 ? 'color' : 'text'}
                      min={30}
                      max={125}
                      maxLength={[65, 100, 20][i]}
                      value={theme[k]}
                      onChange={(e) => {
                        if (k === 'brightness') theme[k] = +e.target.value
                        else theme[k] = e.target.value
                        update()
                      }}
                    />
                  </label>
                ),
              )}
            </>
          )}
          {(tab !== 'news' || a) && (
            <label>
              Обложка
              <select
                value={tab === 'news' ? a.image : theme.cover}
                onChange={(e) => {
                  if (tab === 'news') a.image = e.target.value
                  else theme.cover = e.target.value
                  update()
                }}
              >
                {covers.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
          )}
        </section>
        <section>
          <article style={{ background: theme.background }}>
            <img
              alt=""
              style={{ filter: 'brightness(' + theme.brightness + '%)' }}
              src={base + (tab === 'news' && a ? a.image : theme.cover)}
            />
            <small style={{ color: theme.accent }}>{tab === 'news' ? a?.date : theme.banner}</small>
            <h2>{tab === 'news' ? a?.title : 'SECTOR 07'}</h2>
            <p>{tab === 'news' ? a?.summary : theme.tagline}</p>
            {tab === 'news' ? (
              <p>{a?.body}</p>
            ) : (
              <strong style={{ background: theme.accent }}>{theme.button}</strong>
            )}
          </article>
          <button className="export" onClick={save}>
            Скачать черновик для Studio
          </button>
          <p role="status">{status}</p>
        </section>
      </div>
    </main>
  )
}
