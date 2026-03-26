import axios from 'axios'

const client = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 120_000, // NLP processing can take a while on large files
})

// Normalise error messages from FastAPI
client.interceptors.response.use(
  (res) => res,
  (err) => {
    const detail = err?.response?.data?.detail
    if (typeof detail === 'string') {
      err.message = detail
    } else if (Array.isArray(detail)) {
      err.message = detail.map((d: { msg: string }) => d.msg).join('; ')
    }
    return Promise.reject(err)
  },
)

export default client
