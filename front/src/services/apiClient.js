import axios from 'axios'
import { sessionManager } from './sessionManager'

const DEFAULT_API_URL = 'http://localhost:8080'
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || DEFAULT_API_URL).replace(/\/$/, '')

export class ApiError extends Error {
  constructor(message, { status, data, path } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
    this.path = path
  }
}

function resolveMessage(error, fallback = 'No se pudo completar la solicitud') {
  const data = error?.response?.data
  if (typeof data === 'string' && data.trim()) return data
  return data?.message
    || data?.error
    || data?.detail
    || error?.message
    || fallback
}

export class ApiClient {
  static instance = null

  constructor() {
    if (ApiClient.instance) {
      throw new Error('Ya existe una instancia. Usa ApiClient.getInstance()')
    }

    this.http = axios.create({
      baseURL: API_BASE_URL,
      timeout: 15000,
      headers: {
        Accept: 'application/json',
      },
    })
  }

  static getInstance() {
    if (ApiClient.instance === null) {
      ApiClient.instance = new ApiClient()
    }
    return ApiClient.instance
  }

  async request(path, options = {}) {
    const {
      method = 'GET',
      body,
      auth = true,
      headers = {},
      retryOnUnauthorized = false,
      params,
    } = options

    try {
      const response = await this.http.request({
        url: path,
        method,
        data: body,
        params,
        headers: {
          ...headers,
          ...(auth ? sessionManager.getAuthHeaders() : {}),
        },
      })

      return response.data ?? null
    } catch (error) {
      const status = error?.response?.status
      const data = error?.response?.data

      if (status === 401 && !retryOnUnauthorized) {
        sessionManager.clearSession()
      }

      if (error.code === 'ECONNABORTED') {
        throw new ApiError('La solicitud tardo demasiado. Intentalo nuevamente en unos momentos.', {
          status,
          data,
          path,
        })
      }

      if (!error.response) {
        throw new ApiError('No pudimos conectar con el servicio. Intentalo nuevamente en unos momentos.', {
          status,
          data,
          path,
        })
      }

      throw new ApiError(resolveMessage(error), { status, data, path })
    }
  }

  async requestFirst(paths, options = {}) {
    let lastError = null

    for (const path of paths) {
      try {
        return await this.request(path, options)
      } catch (error) {
        lastError = error
        const canTryNext = error instanceof ApiError && [404, 405].includes(error.status)
        if (!canTryNext) throw error
      }
    }

    throw lastError
  }
}

export const apiClient = ApiClient.getInstance()
