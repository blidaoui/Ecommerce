import api from './api'

/**
 * Create standard REST CRUD methods for an API resource path.
 */
export function createCrudService(resourcePath) {
  return {
    getAll: (config) => api.get(resourcePath, config).then((res) => res.data),
    getById: (id, config) => api.get(`${resourcePath}/${id}`, config).then((res) => res.data),
    create: (payload) => api.post(resourcePath, payload).then((res) => res.data),
    update: (id, payload) => api.put(`${resourcePath}/${id}`, payload).then((res) => res.data),
    remove: (id) => api.delete(`${resourcePath}/${id}`),
  }
}

export const categoriesService = createCrudService('/categories')
export const scategoriesService = createCrudService('/scategories')
export const articlesService = createCrudService('/articles')

/**
 * Extract a string ID from a document or populated Mongoose reference.
 */
export function getItemId(value) {
  if (!value) return ''
  if (typeof value === 'object') return value.id ?? value._id ?? ''
  return String(value)
}

/**
 * Extract a human-readable error message from an Axios error.
 */
export function extractErrorMessage(error, fallback = 'Une erreur est survenue.') {
  return error?.response?.data?.message || error?.message || fallback
}
