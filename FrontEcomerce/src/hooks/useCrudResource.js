import { useCallback, useEffect, useState } from 'react'
import { extractErrorMessage, getItemId } from '../services/crudService'

/**
 * Manage list loading, create/edit modal state, and delete confirmation for a CRUD resource.
 */
export function useCrudResource(service, loadErrorMessage) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [showModal, setShowModal] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteError, setDeleteError] = useState('')
  const [deleting, setDeleting] = useState(false)

  const reload = useCallback(async () => {
    try {
      const data = await service.getAll()
      setItems(data)
      setError('')
    } catch {
      setError(loadErrorMessage)
    }
  }, [service, loadErrorMessage])

  useEffect(() => {
    const controller = new AbortController()

    service.getAll({ signal: controller.signal })
      .then((data) => {
        setItems(data)
        setError('')
      })
      .catch((requestError) => {
        if (requestError.code !== 'ERR_CANCELED') {
          setError(loadErrorMessage)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [service, loadErrorMessage])

  const openCreate = () => {
    setEditingItem(null)
    setFormError('')
    setShowModal(true)
  }

  const openEdit = (item) => {
    setEditingItem(item)
    setFormError('')
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingItem(null)
    setFormError('')
  }

  const submitForm = async (payload) => {
    setSubmitting(true)
    setFormError('')
    try {
      if (editingItem) {
        await service.update(getItemId(editingItem), payload)
      } else {
        await service.create(payload)
      }
      closeModal()
      await reload()
    } catch (requestError) {
      setFormError(extractErrorMessage(requestError, 'Impossible d’enregistrer les données.'))
    } finally {
      setSubmitting(false)
    }
  }

  const openDelete = (item) => {
    setDeleteTarget(item)
    setDeleteError('')
  }

  const closeDelete = () => {
    setDeleteTarget(null)
    setDeleteError('')
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    setDeleteError('')
    try {
      await service.remove(getItemId(deleteTarget))
      closeDelete()
      await reload()
    } catch (requestError) {
      setDeleteError(extractErrorMessage(requestError, 'Impossible de supprimer cet élément.'))
    } finally {
      setDeleting(false)
    }
  }

  return {
    items,
    loading,
    error,
    showModal,
    editingItem,
    formError,
    submitting,
    openCreate,
    openEdit,
    closeModal,
    submitForm,
    deleteTarget,
    deleteError,
    deleting,
    openDelete,
    closeDelete,
    confirmDelete,
  }
}
