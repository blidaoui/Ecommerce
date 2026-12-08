import { useEffect, useState } from 'react'
import Button from 'react-bootstrap/Button'
import Form from 'react-bootstrap/Form'
import ConfirmDeleteModal from '../common/ConfirmDeleteModal'
import CrudModal from '../common/CrudModal'
import { useCrudResource } from '../../hooks/useCrudResource'
import { categoriesService, getItemId, scategoriesService } from '../../services/crudService'

const EMPTY_FORM = { nomscategorie: '', imagescategorie: '', categorieID: '' }

function ListScategorie() {
  const crud = useCrudResource(
    scategoriesService,
    'Impossible de charger les sous-catégories. Vérifiez que le serveur est disponible.',
  )
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [search, setSearch] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    categoriesService.getAll({ signal: controller.signal })
      .then(setCategories)
      .catch(() => {})
    return () => controller.abort()
  }, [])

  const handleOpenCreate = () => {
    setForm({
      ...EMPTY_FORM,
      categorieID: categories[0] ? getItemId(categories[0]) : '',
    })
    crud.openCreate()
  }

  const handleOpenEdit = (scategorie) => {
    setForm({
      nomscategorie: scategorie.nomscategorie || '',
      imagescategorie: scategorie.imagescategorie || '',
      categorieID: getItemId(scategorie.categorieID),
    })
    crud.openEdit(scategorie)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    crud.submitForm({
      nomscategorie: form.nomscategorie.trim(),
      imagescategorie: form.imagescategorie.trim(),
      categorieID: form.categorieID,
    })
  }

  const filtered = crud.items.filter((scat) =>
    scat.nomscategorie?.toLowerCase().includes(search.trim().toLowerCase()),
  )

  return (
    <section>
      <header className="page-heading page-header-row">
        <div>
          <p className="eyebrow">Administration</p>
          <h1>Sous-catégories</h1>
          <p>Gérez les sous-catégories et leur catégorie parente.</p>
        </div>
        <Button className="btn-accent" onClick={handleOpenCreate}>
          + Nouvelle sous-catégorie
        </Button>
      </header>

      <div className="crud-toolbar">
        <Form.Control
          type="search"
          placeholder="Rechercher une sous-catégorie…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="crud-search"
          aria-label="Rechercher une sous-catégorie"
        />
      </div>

      {crud.loading && <p role="status">Chargement des sous-catégories…</p>}
      {crud.error && <p className="request-error" role="alert">{crud.error}</p>}
      {!crud.loading && !crud.error && filtered.length === 0 && (
        <p className="empty-state">Aucune sous-catégorie trouvée.</p>
      )}

      {!crud.loading && !crud.error && filtered.length > 0 && (
        <div className="table-responsive">
          <table className="table article-table">
            <thead>
              <tr>
                <th scope="col">Image</th>
                <th scope="col">Nom de la sous-catégorie</th>
                <th scope="col">Catégorie parente</th>
                <th scope="col" className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((scategorie) => (
                <tr key={getItemId(scategorie)}>
                  <td>
                    {scategorie.imagescategorie ? (
                      <img
                        className="table-article-image"
                        src={scategorie.imagescategorie}
                        alt={scategorie.nomscategorie}
                      />
                    ) : '—'}
                  </td>
                  <td>{scategorie.nomscategorie}</td>
                  <td>{scategorie.categorieID?.nomcategorie || '—'}</td>
                  <td className="text-end">
                    <div className="action-buttons">
                      <Button
                        size="sm"
                        variant="outline-secondary"
                        onClick={() => handleOpenEdit(scategorie)}
                      >
                        Modifier
                      </Button>
                      <Button
                        size="sm"
                        variant="outline-danger"
                        onClick={() => crud.openDelete(scategorie)}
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
        title={crud.editingItem ? 'Modifier la sous-catégorie' : 'Nouvelle sous-catégorie'}
        submitLabel={crud.editingItem ? 'Enregistrer' : 'Créer'}
        submitting={crud.submitting}
        error={crud.formError}
        onClose={crud.closeModal}
        onSubmit={handleSubmit}
      >
        <Form.Group className="mb-3" controlId="scategorie-nom">
          <Form.Label>Nom de la sous-catégorie *</Form.Label>
          <Form.Control
            type="text"
            required
            value={form.nomscategorie}
            onChange={(e) => setForm({ ...form, nomscategorie: e.target.value })}
            placeholder="Ex: Ordinateurs portables"
          />
        </Form.Group>

        <Form.Group className="mb-3" controlId="scategorie-categorie">
          <Form.Label>Catégorie parente *</Form.Label>
          <Form.Select
            required
            value={form.categorieID}
            onChange={(e) => setForm({ ...form, categorieID: e.target.value })}
          >
            <option value="">-- Choisir une catégorie --</option>
            {categories.map((cat) => (
              <option key={getItemId(cat)} value={getItemId(cat)}>
                {cat.nomcategorie}
              </option>
            ))}
          </Form.Select>
        </Form.Group>

        <Form.Group className="mb-2" controlId="scategorie-image">
          <Form.Label>URL de l’image</Form.Label>
          <Form.Control
            type="text"
            value={form.imagescategorie}
            onChange={(e) => setForm({ ...form, imagescategorie: e.target.value })}
            placeholder="https://exemple.com/image.jpg"
          />
        </Form.Group>
        {form.imagescategorie && (
          <img
            src={form.imagescategorie}
            alt="Aperçu"
            className="form-image-preview"
          />
        )}
      </CrudModal>

      <ConfirmDeleteModal
        show={Boolean(crud.deleteTarget)}
        itemName={crud.deleteTarget?.nomscategorie || ''}
        deleting={crud.deleting}
        error={crud.deleteError}
        onClose={crud.closeDelete}
        onConfirm={crud.confirmDelete}
      />
    </section>
  )
}

export default ListScategorie
