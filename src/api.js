// src/api.js
const BASE = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api')).replace(/\/+$/, '')

let token = localStorage.getItem('stockify_token')

export const getToken = () => token
export const setToken = (t) => {
  token = t
  if (t) localStorage.setItem('stockify_token', t)
  else localStorage.removeItem('stockify_token')
}

async function request(method, path, body) {
  let res
  try {
    res = await fetch(BASE + path, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error(
      import.meta.env.DEV
        ? 'Tidak bisa menghubungi server. Pastikan backend menyala: npm run dev di folder server.'
        : 'Tidak bisa menghubungi server. Periksa koneksi internet atau coba beberapa saat lagi.'
    )
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const e = new Error(data.error || `Server menolak permintaan (kode ${res.status}).`)
    e.status = res.status
    throw e
  }
  return data
}

export const login = (data) => request('POST', '/auth/login', data)
export const register = (data) => request('POST', '/auth/register', data)
export const me = () => request('GET', '/auth/me')

export const getUsers = () => request('GET', '/users')
export const createUser = (data) => request('POST', '/users', data)
export const updateUser = (id, data) => request('PUT', `/users/${id}`, data)
export const deleteUser = (id) => request('DELETE', `/users/${id}`)

export const getProducts = () => request('GET', '/products')
export const createProduct = (data) => request('POST', '/products', data)
export const updateProduct = (id, data) => request('PUT', `/products/${id}`, data)
export const deleteProduct = (id) => request('DELETE', `/products/${id}`)

export const getCategories = () => request('GET', '/categories')
export const createCategory = (data) => request('POST', '/categories', data)
export const updateCategory = (id, data) => request('PUT', `/categories/${id}`, data)
export const deleteCategory = (id) => request('DELETE', `/categories/${id}`)

export const getTransactions = () => request('GET', '/transactions')
export const createTransaction = (data) => request('POST', '/transactions', data)

export const resetDemo = () => request('POST', '/demo/reset')