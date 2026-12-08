import { useEffect, useState } from 'react'
import api from '../../services/api'
import CardArticle from './CardArticle'

function ListArticleClient() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    api.get('/articles', { signal: controller.signal })
      .then(({ data }) => setArticles(data))
      .catch((err) => { if (err.code !== 'ERR_CANCELED') setError('Unable to load articles.') })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [])

  return (
    <section>
      <div className="shop-hero">
        <p className="eyebrow">Our collection</p>
        <h1>Shop</h1>
        <p>Discover the latest products in our catalogue.</p>
      </div>

      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border" style={{ color: '#6c63ff' }} role="status" />
        </div>
      )}
      {error && <p className="request-error" role="alert">{error}</p>}
      {!loading && !error && articles.length === 0 && (
        <p className="empty-state">No articles available at the moment.</p>
      )}
      {!loading && !error && articles.length > 0 && (
        <div className="article-grid">
          {articles.map((article) => (
            <CardArticle key={article.id ?? article.reference} article={article} />
          ))}
        </div>
      )}
    </section>
  )
}

export default ListArticleClient
