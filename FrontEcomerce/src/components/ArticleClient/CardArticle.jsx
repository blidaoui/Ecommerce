import Card from 'react-bootstrap/Card'

function CardArticle({ article }) {
  return (
    <Card className="article-card">
      {article.imageart ? (
        <Card.Img
          variant="top"
          src={article.imageart}
          alt={article.designation || 'Article'}
          className="article-card-image"
        />
      ) : (
        <div className="article-image-placeholder" aria-hidden="true">
          <span style={{ fontSize: '2rem' }}>🛍️</span>
        </div>
      )}
      <Card.Body>
        <Card.Title>{article.designation}</Card.Title>
        <Card.Text as="div">
          {article.marque && <span><strong>Brand:</strong> {article.marque}</span>}
          <span><strong>Ref:</strong> {article.reference || '—'}</span>
          <span><strong>Stock:</strong> {article.qtestock ?? '—'} units</span>
        </Card.Text>
        <div className="price-badge">{article.prix ?? '—'} DT</div>
      </Card.Body>
    </Card>
  )
}

export default CardArticle
