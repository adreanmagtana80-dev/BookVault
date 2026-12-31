
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

const API_URL = 'https://bookvault-o568.onrender.com'

describe('BookVault API Tests', () => {
  it('should return 200 for API health check', async () => {
    const response = await fetch(`${API_URL}/api/v1/health`)
    assert.equal(response.status, 200)

    const data = await response.json()
    assert.equal(data.success, true)
  })

  it('should return 200 for Swagger documentation', async () => {
    const response = await fetch(`${API_URL}/api-docs/`)
    assert.equal(response.status, 200)
  })

  it('should reject GET books without authentication', async () => {
    const response = await fetch(`${API_URL}/api/v1/books`)
    assert.equal(response.status, 401)
  })

  it('should reject POST books without authentication', async () => {
    const response = await fetch(`${API_URL}/api/v1/books`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Test Book',
        isbn: 'TEST-123',
        category_id: 1
      })
    })

    assert.equal(response.status, 401)
  })

  it('should reject DELETE books without authentication', async () => {
    const response = await fetch(`${API_URL}/api/v1/books/99999`, {
      method: 'DELETE'
    })

    assert.equal(response.status, 401)
  })
})
