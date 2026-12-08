import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Form from 'react-bootstrap/Form'
import Modal from 'react-bootstrap/Modal'

/**
 * Shared modal wrapper for create and edit forms.
 */
function CrudModal({
  show,
  title,
  submitLabel,
  submitting,
  error,
  onClose,
  onSubmit,
  children,
}) {
  return (
    <Modal show={show} onHide={submitting ? undefined : onClose} centered>
      <Form onSubmit={onSubmit}>
        <Modal.Header closeButton={!submitting}>
          <Modal.Title>{title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && (
            <Alert variant="danger" className="mb-3">
              {error}
            </Alert>
          )}
          {children}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onClose} disabled={submitting}>
            Annuler
          </Button>
          <Button type="submit" className="btn-accent" disabled={submitting}>
            {submitting ? 'Enregistrement…' : submitLabel}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}

export default CrudModal
