import { createRoot } from 'react-dom/client'
import { useState, useRef, useEffect, useLayoutEffect, type ReactNode } from 'react'
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Menu,
  Play,
  Plus,
  X,
} from 'lucide-react'
import { Wordmark } from './Wordmark'
import { text, type Labels, type Lang } from './content'
import { parseNews } from './feed'
import './styles.css'
import './mobile.css'

type Article = {
  id: string
  date: string
  title: string
  summary: string
  body: string
  url: string
  image: string
}
type News = Article[] | 'error' | 'pending'
type Release = {
  version: string
  game: { bytes: number; url: string; sha256: string }
  launcher?: { url: string; version: string }
}
declare const __RELEASE__: Release | null
declare const __LOCAL_SIZE__: number
declare const __PRESENTATION__: {
  accent: string
  background: string
  cover: string
  tagline: string
  brightness: number
  angled: boolean
  banner: string
  button: string
}
const design = __PRESENTATION__
const style = document.documentElement.style
style.setProperty('--yellow', design.accent)
style.setProperty('--ink', design.background)
document.documentElement.classList.toggle('square-buttons', !design.angled)
const release = __RELEASE__
const localSize = __LOCAL_SIZE__
const base = import.meta.env.BASE_URL
const available = Boolean(release || localSize)
const anchors = ['home', 'about', 'maps', 'news']
const maps = ['customs', 'bunker', 'range']
const media = (name: string) => base + 'media/' + name + '.webp'

function Header({ lang, setLang, t }: { lang: Lang; setLang: (lang: Lang) => void; t: Labels }) {
  const [panel, setPanel] = useState<'language' | 'nav' | null>(null)
  const [active, setActive] = useState('home')
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const language = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    function update() {
      for (const id of ['maps', 'about', 'news', 'home']) {
        if (
          (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <=
          window.innerHeight * 0.28
        ) {
          setActive(id)
          break
        }
      }
    }
    function outside(e: Event) {
      if (!header.current?.contains(e.target as Node)) setPanel(null)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      window.removeEventListener('scroll', update)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [])
  return (
    <header
      ref={header}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && panel) {
          ;(panel === 'language' ? language : toggle).current?.focus()
          setPanel(null)
        }
      }}
    >
      <div className="bar">
        <a
          className="badge"
          href="#home"
          aria-label={'SECTOR 07 — ' + t.nav[0]}
          onClick={() => setPanel(null)}
        >
          <span
            className="brand-mark"
            role="img"
            aria-label="07"
            style={{ maskImage: 'url(' + base + 'mark-mask.svg)' }}
          />
        </a>
        <button
          ref={toggle}
          className="menu-toggle"
          aria-expanded={panel === 'nav'}
          aria-label={t.menu}
          aria-controls="nav"
          onClick={() => setPanel(panel === 'nav' ? null : 'nav')}
        >
          {panel === 'nav' ? <X /> : <Menu />}
        </button>
        <nav id="nav" className={panel === 'nav' ? 'open' : ''}>
          {anchors.map((a, i) => (
            <a
              key={a}
              href={'#' + a}
              aria-current={a === active ? 'location' : undefined}
              onClick={() => setPanel(null)}
            >
              {t.nav[i]}
            </a>
          ))}
        </nav>
        <div className="locale">
          <button
            ref={language}
            aria-expanded={panel === 'language'}
            aria-label={t.language + ' ' + lang.toUpperCase()}
            onClick={() => setPanel(panel === 'language' ? null : 'language')}
          >
            {lang}
            <ChevronDown size={17} strokeWidth={3} />
          </button>
          {panel === 'language' && (
            <div className="languages">
              {(['ru', 'en'] as const).map((l) => (
                <button
                  key={l}
                  lang={l}
                  aria-pressed={lang === l}
                  onClick={() => {
                    setLang(l)
                    setPanel(null)
                    language.current?.focus()
                  }}
                >
                  {l === 'ru' ? 'Русский' : 'English'} {lang === l && <Check size={17} />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

function Heading({ children }: { children: ReactNode }) {
  return (
    <h2 className="heading">
      <span>{children}</span>
    </h2>
  )
}
function DownloadButton({ t }: { t: Labels }) {
  return (
    <a className="action yellow" href="#download">
      <Download strokeWidth={3} />
      <span>{release?.launcher ? t.launcher : available ? t.download : t.install}</span>
    </a>
  )
}

function NewsGrid({ items, t, reload }: { items: News; t: Labels; reload: () => void }) {
  const [more, setMore] = useState(false)
  return (
    <section className="section news" id="news">
      <div className="wrap">
        <Heading>{t.nav[3]}</Heading>
        {items === 'pending' ? (
          <p role="status">{t.loading}</p>
        ) : items === 'error' ? (
          <p role="alert">
            {t.error}{' '}
            <button className="inline" onClick={reload}>
              {t.retry}
            </button>
          </p>
        ) : items.length === 0 ? (
          <p>{t.empty}</p>
        ) : (
          <>
            <div className="news-grid">
              {items.slice(0, more ? items.length : 3).map((a) => (
                <a key={a.id} href={a.url} className="news-tile">
                  <img
                    src={base + a.image}
                    alt=""
                    onError={(e) => {
                      e.currentTarget.hidden = true
                    }}
                  />
                  <span>{a.title}</span>
                  <ArrowUpRight aria-hidden="true" />
                </a>
              ))}
            </div>
            {items.length > 3 && (
              <button className="inline" onClick={() => setMore(!more)} aria-expanded={more}>
                {more ? t.less : t.more}
              </button>
            )}
          </>
        )}
      </div>
    </section>
  )
}

function About({ t }: { t: Labels }) {
  return (
    <section id="about" className="section about">
      <div className="wrap">
        <Heading>{t.nav[1]}</Heading>
        <p className="intro">{t.story}</p>
        <div className="modes">
          {t.modes.map(([title, desc], i) => (
            <article key={i}>
              <img loading="lazy" src={media(i ? 'demolition' : 'team')} alt="" />
              <div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Levels({ t }: { t: Labels }) {
  const [selected, select] = useState(0)
  const [name, info] = t.maps[selected]
  return (
    <section id="maps" className="section levels">
      <div className="wrap">
        <Heading>{t.nav[2]}</Heading>
        <div className="level">
          <img loading="lazy" key={selected} src={media(maps[selected])} alt="" />
          <div className="level-copy" aria-live="polite">
            <b>
              0{selected + 1} <span>/ 03</span>
            </b>
            <h3>{name}</h3>
            <p>{info}</p>
          </div>
          <div className="arrows">
            <button aria-label={t.previous} onClick={() => select((selected + 2) % 3)}>
              <ChevronLeft />
            </button>
            <button aria-label={t.next} onClick={() => select((selected + 1) % 3)}>
              <ChevronRight />
            </button>
          </div>
        </div>
        <div className="level-list">
          {t.maps.map(([title], i) => (
            <button key={i} aria-pressed={i === selected} onClick={() => select(i)}>
              {title}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

function Guide({ t }: { t: Labels }) {
  return (
    <section className="section guide" id="friends">
      <div className="wrap">
        <Heading>{t.team}</Heading>
        <ol className="steps">
          {t.steps.map(([title, body], i) => (
            <li key={i}>
              <span aria-hidden="true">0{i + 1}</span>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
        <div id="faq" className="faq">
          <Heading>{t.faq}</Heading>
          {t.questions.map(([q, a], i) => (
            <details key={i}>
              <summary>
                {q}
                <Plus aria-hidden="true" />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

function DownloadPanel({ t, lang }: { t: Labels; lang: Lang }) {
  const [copied, setCopied] = useState(false)
  const [manual, setManual] = useState(false)
  const game = release?.game
  const launcher = release?.launcher
  const size = new Intl.NumberFormat(lang, { maximumFractionDigits: 2 }).format(
    (game?.bytes || localSize) / 1e9,
  )
  const url = game?.url || base + 'local/Sector07-Windows-x64.zip'
  return (
    <div className="dialog-copy">
      <div className="kicker">
        Windows x64{' '}
        {launcher
          ? ' / ' + t.launcherLabel + ' ' + launcher.version
          : release && ' / ' + t.version + ' ' + release.version}
      </div>
      <h2 id="modal-title">{available ? t.download : t.install}</h2>
      {!available && <p className="notice">{t.pending}</p>}
      {!!localSize && <p>{t.local}</p>}
      {launcher && (
        <>
          <a className="action yellow" href={launcher.url}>
            <Download />
            {t.launcher}
          </a>
          <p>{t.launch}</p>
        </>
      )}
      {available && (
        <a href={url} download className={launcher ? 'inline zip-link' : 'action yellow zip-link'}>
          <Download />
          {t.zip}
          {launcher && ' ' + release?.version} · {size} {lang === 'ru' ? 'ГБ' : 'GB'}
        </a>
      )}
      <h3>{t.archive}</h3>
      <p>{launcher ? t.importZip : t.unpack}</p>
      {game && (
        <div className="checksum">
          <strong>{t.checksum}</strong>
          <code tabIndex={0}>{game.sha256}</code>
          {!manual && (
            <button
              className="inline"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(game.sha256)
                  setCopied(true)
                } catch {
                  setManual(true)
                }
              }}
            >
              {copied ? <Check size={17} /> : <Copy size={17} />} {copied ? t.copied : t.copy}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function Modal({
  t,
  close,
  children,
  video,
}: {
  t: Labels
  close: () => void
  children: ReactNode
  video: boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const d = dialog.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      aria-labelledby="modal-title"
      className={video ? 'cinema' : ''}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="modal-body">
        <button className="close" aria-label={t.close} onClick={close}>
          <X size={25} />
        </button>
        {children}
      </div>
    </dialog>
  )
}

function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return localStorage.getItem('sector-language') === 'en' ? 'en' : 'ru'
    } catch {
      return 'ru'
    }
  })
  const t: Labels =
    lang === 'ru' ? { ...text.ru, tagline: design.tagline, launcher: design.button } : text.en
  const [items, setItems] = useState<News>('pending')
  const [attempt, retry] = useState(0)
  const [hash, setHash] = useState(location.hash)
  const reload = () => retry((x) => x + 1)
  const articleId = hash.startsWith('#news/') ? hash.slice(6) : null
  const article = Array.isArray(items) && items.find((a) => a.id === articleId)
  const modal = articleId !== null || hash === '#download' || hash === '#gameplay'
  useEffect(() => {
    const onHash = () => setHash(location.hash)
    window.addEventListener('hashchange', onHash)
    const target = document.getElementById(location.hash.slice(1))
    if (target) target.scrollIntoView({ behavior: 'instant' })
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = 'SECTOR 07 — ' + (article ? article.title : t.tagline)
    try {
      localStorage.setItem('sector-language', lang)
    } catch {
      /* optional */
    }
  }, [lang, t, article])
  useEffect(() => {
    const c = new AbortController()
    const timer = setTimeout(() => c.abort(), 10000)
    let active = true
    setItems('pending')
    const get = async (suffix: string) => {
      const r = await fetch(base + 'feed/news' + suffix + '.json', {
        signal: c.signal,
        cache: 'no-cache',
      })
      if (!r.ok) throw Error()
      return parseNews(await r.json())
    }
    get(lang === 'en' ? '.en' : '')
      .catch((e) => {
        if (lang === 'en' && !c.signal.aborted) return get('')
        throw e
      })
      .then((entries) => {
        if (active) setItems(entries)
      })
      .catch(() => {
        if (active) setItems('error')
      })
      .finally(() => clearTimeout(timer))
    return () => {
      active = false
      c.abort()
      clearTimeout(timer)
    }
  }, [lang, attempt])
  function close() {
    if (history.state?.sectorModal) {
      history.back()
      return
    }
    const path = articleId !== null ? '#news' : '#home'
    history.replaceState(null, '', path)
    setHash(path)
    document.getElementById(path.slice(1))?.scrollIntoView()
  }
  return (
    <div
      onClick={(e) => {
        const a = (e.target as Element).closest('a')
        if (
          !a ||
          e.defaultPrevented ||
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.altKey ||
          e.button !== 0
        )
          return
        const h = a.getAttribute('href') || ''
        if (!/^#(news\/|download$|gameplay$)/.test(h)) return
        e.preventDefault()
        history.pushState({ sectorModal: true }, '', h)
        setHash(h)
      }}
    >
      <Header lang={lang} setLang={setLang} t={t} />
      <main>
        <section id="home" className="hero">
          <img
            className="hero-art"
            src={base + design.cover}
            style={{ filter: 'brightness(' + design.brightness + '%)' }}
            alt=""
            fetchPriority="high"
          />
          <div className="wrap">
            <div className="hero-copy">
              {lang === 'ru' && design.banner && <div className="studio-banner">{design.banner}</div>}
              <h1 aria-label="SECTOR 07">
                <Wordmark />
              </h1>
              <p className="tagline">
                <span>{t.tagline}</span>
              </p>
              <div className="actions">
                <DownloadButton t={t} />
                <a className="action outline" href="#gameplay">
                  <Play fill="currentColor" />
                  <span>{t.watch}</span>
                </a>
              </div>
            </div>
          </div>
        </section>
        <NewsGrid items={items} t={t} reload={reload} />
        <About t={t} />
        <Levels t={t} />
        <Guide t={t} />
      </main>
      <footer>
        <div className="wrap">
          <a href="#home" aria-label="SECTOR 07">
            <Wordmark />
          </a>
          <a href="#friends">{t.team}</a>
          <a href="#faq">FAQ</a>
          <a href="?studio=1">Studio</a>
          <a href="#download">{available ? t.download : t.install}</a>
          <a aria-label={t.top} href="#home">
            <ArrowUp />
          </a>
        </div>
      </footer>
      {modal && (
        <Modal t={t} close={close} video={hash === '#gameplay'}>
          {hash === '#gameplay' ? (
            <>
              <h2 id="modal-title">{t.gameplay}</h2>
              <video
                aria-label={t.video}
                src={base + 'media/gameplay.mp4'}
                controls
                autoPlay
                playsInline
                muted
                loop
              />
              <p>
                {t.video}{' '}
                <a className="inline" href={base + 'media/gameplay.mp4'}>
                  {t.fallback}
                </a>
              </p>
            </>
          ) : hash === '#download' ? (
            <DownloadPanel t={t} lang={lang} />
          ) : article ? (
            <>
              <img className="article-image" src={base + article.image} alt="" />
              <div className="dialog-copy">
                <time className="kicker" dateTime={article.date}>
                  {new Date(article.date + 'T00:00:00Z').toLocaleDateString(lang, {
                    dateStyle: 'long',
                    timeZone: 'UTC',
                  })}
                </time>
                <h2 id="modal-title">{article.title}</h2>
                <h3>{article.summary}</h3>
                {article.body.split('\n\n').map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </>
          ) : (
            <div className="dialog-copy">
              <h2 id="modal-title">
                {items === 'error' ? t.error : items === 'pending' ? t.loading : t.notFound}
              </h2>
              {items === 'error' && (
                <button className="inline" onClick={reload}>
                  {t.retry}
                </button>
              )}
            </div>
          )}
        </Modal>
      )}
    </div>
  )
}

const root = createRoot(document.getElementById('root')!)
if (new URLSearchParams(location.search).get('studio') === '1') {
  import('./Studio').then(({ Studio }) => root.render(<Studio />))
    .catch(() => { location.replace(location.pathname) })
} else root.render(<App />)
