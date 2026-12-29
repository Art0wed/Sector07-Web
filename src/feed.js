export function parseNews(data) {
  if (data?.schema !== 1 || !Array.isArray(data.items)) throw Error('schema')
  const ids = new Set()
  for (const article of data.items) {
    if (
      !article ||
      !['id', 'title', 'summary', 'body', 'image', 'date', 'url'].every(
        (k) => typeof article[k] === 'string' && article[k].trim(),
      ) ||
      !/^[a-z0-9-]+$/.test(article.id) ||
      article.url !== '#news/' + article.id ||
      ids.has(article.id) ||
      !/^media\/[\w-]+\.(webp|png|jpg)$/.test(article.image) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(article.date) ||
      new Date(article.date).toISOString().slice(0, 10) !== article.date
    )
      throw Error('article')
    ids.add(article.id)
  }
  return data.items
}
