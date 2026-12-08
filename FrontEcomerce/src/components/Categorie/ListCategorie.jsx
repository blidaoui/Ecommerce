import { useState } from 'react'
import Button from 'react-bootstrap/Button'
import Form from 'react-bootstrap/Form'
import ConfirmDeleteModal from '../common/ConfirmDeleteModal'
import CrudModal from '../common/CrudModal'
import { useCrudResource } from '../../hooks/useCrudResource'
import { categoriesService, getItemId } from '../../services/crudService'

const EMPTY_FORM = { nomcategorie: '', imagecategorie: '' }

function ListCategorie() {
  const crud = useCrudResource(
    categoriesService,
    'Impossible de charger les catégories. Vérifiez que le serveur est disponible.',
  )
  const [form, setForm] = useState(EMPTY_FORM)
  const [search, setSearch] = useState('')

  const handleOpenCreate = () => {
    setForm(EMPTY_FORM)
    crud.openCreate()
  }

  const handleOpenEdit = (categorie) => {
    setForm({
      nomcategorie: categorie.nomcategorie || '',
      imagecategorie: categorie.imagecategorie || '',
    })
    crud.openEdit(categorie)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    crud.submitForm({
      nomcategorie: form.nomcategorie.trim(),
      imagecategorie: form.imagecategorie.trim(),
    })
  }

  const filtered = crud.items.filter((cat) =>
    cat.nomcategorie?.toLowerCase().includes(search.trim().toLowerCase()),
  )

  return (
    <section>
      <header className="page-heading page-header-row">
        <div>
          <p className="eyebrow">Administration</p>
          <h1>Catégories</h1>
          <p>Ajoutez, modifiez ou supprimez les catégories de la boutique.</p>
        </div>
        <Button className="btn-accent" onClick={handleOpenCreate}>
          + Nouvelle catégorie
        </Button>
      </header>

      <div className="crud-toolbar">
        <Form.Control
          type="search"
          placeholder="Rechercher une catégorie…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="crud-search"
          aria-label="Rechercher une catégorie"
        />
      </div>

      {crud.loading && <p role="status">Chargement des catégories…</p>}
      {crud.error && <p className="request-error" role="alert">{crud.error}</p>}
      {!crud.loading && !crud.error && filtered.length === 0 && (
        <p className="empty-state">Aucune catégorie trouvée.</p>
      )}

      {!crud.loading && !crud.error && filtered.length > 0 && (
        <div className="table-responsive">
          <table className="table article-table">
            <thead>
              <tr>
                <th scope="col">Image</th>
                <th scope="col">Nom de la catégorie</th>
                <th scope="col" className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((categorie) => (
                <tr key={getItemId(categorie)}>
                  <td>
                    {categorie.imagecategorie ? (
                      <img
                        className="table-article-image"
                        src={categorie.imagecategorie}
                        alt={categorie.nomcategorie}
                      />
                    ) : '—'}
                  </td>
                  <td>{categorie.nomcategorie}</td>
                  <td className="text-end">
                    <div className="action-buttons">
                      <Button
                        size="sm"
                        variant="outline-secondary"
                        onClick={() => handleOpenEdit(categorie)}
                      >
                        Modifier
                      </Button>
                      <Button
                        size="sm"
                        variant="outline-danger"
                        onClick={() => crud.openDelete(categorie)}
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
        title={crud.editingItem ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
        submitLabel={crud.editingItem ? 'Enregistrer' : 'Créer'}
        submitting={crud.submitting}
        error={crud.formError}
        onClose={crud.closeModal}
        onSubmit={handleSubmit}
      >
        <Form.Group className="mb-3" controlId="categorie-nom">
          <Form.Label>Nom de la catégorie *</Form.Label>
          <Form.Control
            type="text"
            required
            value={form.nomcategorie}
            onChange={(e) => setForm({ ...form, nomcategorie: e.target.value })}
            placeholder="Ex: Informatique"
          />
        </Form.Group>

        <Form.Group className="mb-2" controlId="categorie-image">
          <Form.Label>URL de l’image</Form.Label>
          <Form.Control
            type="text"
            value={form.imagecategorie}
            onChange={(e) => setForm({ ...form, imagecategorie: e.target.value })}
            placeholder="https://exemple.com/image.jpg"
          />
        </Form.Group>
        {form.imagecategorie && (
          <img
            src={form.imagecategorie}
            alt="Aperçu"
            className="form-image-preview"
          />
        )}
      </CrudModal>

      <ConfirmDeleteModal
        show={Boolean(crud.deleteTarget)}
        itemName={crud.deleteTarget?.nomcategorie || ''}
        deleting={crud.deleting}
        error={crud.deleteError}
        onClose={crud.closeDelete}
        onConfirm={crud.confirmDelete}
      />
    </section>
  )
}

export default ListCategorie
