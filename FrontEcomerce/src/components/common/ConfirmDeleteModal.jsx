import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Modal from 'react-bootstrap/Modal'

/**
 * Shared confirmation modal before deleting a record.
 */
function ConfirmDeleteModal({
  show,
  itemName,
  deleting,
  error,
  onClose,
  onConfirm,
}) {
  return (
    <Modal show={show} onHide={deleting ? undefined : onClose} centered>
      <Modal.Header closeButton={!deleting}>
        <Modal.Title>Confirmer la suppression</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {error && (
          <Alert variant="danger" className="mb-3">
            {error}
          </Alert>
        )}
        <p className="mb-0">
          Voulez-vous vraiment supprimer <strong>{itemName}</strong> ? Cette action est irréversible.
        </p>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-secondary" onClick={onClose} disabled={deleting}>
          Annuler
        </Button>
        <Button variant="danger" onClick={onConfirm} disabled={deleting}>
          {deleting ? 'Suppression…' : 'Supprimer'}
        </Button>
      </Modal.Footer>
    </Modal>
  )
}

export default ConfirmDeleteModal
