import { useEffect, useState } from 'react'
import Button from 'react-bootstrap/Button'
import Col from 'react-bootstrap/Col'
import Form from 'react-bootstrap/Form'
import Row from 'react-bootstrap/Row'
import ConfirmDeleteModal from '../common/ConfirmDeleteModal'
import CrudModal from '../common/CrudModal'
import { useCrudResource } from '../../hooks/useCrudResource'
import { articlesService, getItemId, scategoriesService } from '../../services/crudService'

const EMPTY_FORM = {
  reference: '',
  designation: '',
  marque: '',
  prix: '',
  qtestock: '0',
  imageart: '',
  scategorieID: '',
}

const ListArticle = () => {
  const crud = useCrudResource(
    articlesService,
    'Impossible de charger les articles. Vérifiez que le serveur est disponible.',
  )
  const [scategories, setScategories] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [search, setSearch] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    scategoriesService.getAll({ signal: controller.signal })
      .then(setScategories)
      .catch(() => {})
    return () => controller.abort()
  }, [])

  const handleOpenCreate = () => {
    setForm({
      ...EMPTY_FORM,
      scategorieID: scategories[0] ? getItemId(scategories[0]) : '',
    })
    crud.openCreate()
  }

  const handleOpenEdit = (article) => {
    setForm({
      reference: article.reference || '',
      designation: article.designation || '',
      marque: article.marque || '',
      prix: article.prix ?? '',
      qtestock: article.qtestock ?? 0,
      imageart: article.imageart || '',
      scategorieID: getItemId(article.scategorieID),
    })
    crud.openEdit(article)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    crud.submitForm({
      reference: form.reference.trim(),
      designation: form.designation.trim(),
      marque: form.marque.trim(),
      prix: Number(form.prix),
      qtestock: Number(form.qtestock),
      imageart: form.imageart.trim(),
      scategorieID: form.scategorieID,
    })
  }

  const query = search.trim().toLowerCase()
  const filtered = crud.items.filter((article) => {
    if (!query) return true
    return [article.reference, article.designation, article.marque]
      .some((field) => field?.toLowerCase().includes(query))
  })

  return (
    <section>
      <header className="page-heading page-header-row">
        <div>
          <p className="eyebrow">Administration</p>
          <h1>Articles</h1>
          <p>Ajoutez, modifiez ou supprimez les articles de la boutique.</p>
        </div>
        <Button className="btn-accent" onClick={handleOpenCreate}>
          + Nouvel article
        </Button>
      </header>

      <div className="crud-toolbar">
        <Form.Control
          type="search"
          placeholder="Rechercher par référence, désignation ou marque…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="crud-search"
          aria-label="Rechercher un article"
        />
      </div>

      {crud.loading && <p role="status">Chargement des articles…</p>}
      {crud.error && <p className="request-error" role="alert">{crud.error}</p>}
      {!crud.loading && !crud.error && filtered.length === 0 && (
        <p className="empty-state">Aucun article n’est disponible pour le moment.</p>
      )}

      {!crud.loading && !crud.error && filtered.length > 0 && (
        <div className="table-responsive">
          <table className="table article-table">
            <thead>
              <tr>
                <th scope="col">Image</th>
                <th scope="col">Référence</th>
                <th scope="col">Désignation</th>
                <th scope="col">Marque</th>
                <th scope="col">Sous-catégorie</th>
                <th scope="col">Prix</th>
                <th scope="col">Quantité</th>
                <th scope="col" className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((article) => (
                <tr key={getItemId(article) || article.reference}>
                  <td>
                    {article.imageart ? (
                      <img
                        className="table-article-image"
                        src={article.imageart}
                        alt={article.designation || 'Article'}
                      />
                    ) : '—'}
                  </td>
                  <td>{article.reference}</td>
                  <td>{article.designation}</td>
                  <td>{article.marque || '—'}</td>
                  <td>{article.scategorieID?.nomscategorie || '—'}</td>
                  <td>{article.prix}</td>
                  <td>{article.qtestock}</td>
                  <td className="text-end">
                    <div className="action-buttons">
                      <Button
                        size="sm"
                        variant="outline-secondary"
                        onClick={() => handleOpenEdit(article)}
                      >
                        Modifier
                      </Button>
                      <Button
                        size="sm"
                        variant="outline-danger"
                        onClick={() => crud.openDelete(article)}
                      >
                        Supprimer
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <CrudModal
        show={crud.showModal}
        title={crud.editingItem ? 'Modifier l’article' : 'Nouvel article'}
        submitLabel={crud.editingItem ? 'Enregistrer' : 'Créer'}
        submitting={crud.submitting}
        error={crud.formError}
        onClose={crud.closeModal}
        onSubmit={handleSubmit}
      >
        <Row>
          <Col md={6}>
            <Form.Group className="mb-3" controlId="article-reference">
              <Form.Label>Référence *</Form.Label>
              <Form.Control
                type="text"
                required
                value={form.reference}
                onChange={(e) => setForm({ ...form, reference: e.target.value })}
                placeholder="Ex: REF-001"
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group className="mb-3" controlId="article-marque">
              <Form.Label>Marque *</Form.Label>
              <Form.Control
                type="text"
                required
                value={form.marque}
                onChange={(e) => setForm({ ...form, marque: e.target.value })}
                placeholder="Ex: Dell"
              />
            </Form.Group>
          </Col>
        </Row>

        <Form.Group className="mb-3" controlId="article-designation">
          <Form.Label>Désignation *</Form.Label>
          <Form.Control
            type="text"
            required
            value={form.designation}
            onChange={(e) => setForm({ ...form, designation: e.target.value })}
            placeholder="Ex: PC Portable XPS 13"
          />
        </Form.Group>

        <Row>
          <Col md={6}>
            <Form.Group className="mb-3" controlId="article-prix">
              <Form.Label>Prix *</Form.Label>
              <Form.Control
                type="number"
                required
                min="0"
                step="any"
                value={form.prix}
                onChange={(e) => setForm({ ...form, prix: e.target.value })}
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group className="mb-3" controlId="article-qte">
              <Form.Label>Quantité en stock *</Form.Label>
              <Form.Control
                type="number"
                required
                min="0"
                step="1"
                value={form.qtestock}
                onChange={(e) => setForm({ ...form, qtestock: e.target.value })}
              />
            </Form.Group>
          </Col>
        </Row>

        <Form.Group className="mb-3" controlId="article-scategorie">
          <Form.Label>Sous-catégorie *</Form.Label>
          <Form.Select
            required
            value={form.scategorieID}
            onChange={(e) => setForm({ ...form, scategorieID: e.target.value })}
          >
            <option value="">-- Choisir une sous-catégorie --</option>
            {scategories.map((scat) => (
              <option key={getItemId(scat)} value={getItemId(scat)}>
                {scat.nomscategorie}
              </option>
            ))}
          </Form.Select>
        </Form.Group>

        <Form.Group className="mb-2" controlId="article-image">
          <Form.Label>URL de l’image</Form.Label>
          <Form.Control
            type="text"
            value={form.imageart}
            onChange={(e) => setForm({ ...form, imageart: e.target.value })}
            placeholder="https://exemple.com/image.jpg"
          />
        </Form.Group>
        {form.imageart && (
          <img
            src={form.imageart}
            alt="Aperçu"
            className="form-image-preview"
          />
        )}
      </CrudModal>

      <ConfirmDeleteModal
        show={Boolean(crud.deleteTarget)}
        itemName={crud.deleteTarget?.designation || crud.deleteTarget?.reference || ''}
        deleting={crud.deleting}
        error={crud.deleteError}
        onClose={crud.closeDelete}
        onConfirm={crud.confirmDelete}
      />
    </section>
  )
}

export default ListArticle
