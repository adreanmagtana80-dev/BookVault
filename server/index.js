import swaggerUi from 'swagger-ui-express'
import swaggerSpec from './swagger.js'
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { createClient } from '@supabase/supabase-js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))
// Supabase client
const getSupabaseClient = (accessToken) => {
  return createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY,
    {
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    }
  )
}

// Authentication middleware
const authenticateUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token required'
      })
    }

    const accessToken = authHeader.split(' ')[1]
    const supabase = getSupabaseClient(accessToken)

    const { data: { user }, error } =
      await supabase.auth.getUser()

    if (error || !user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token'
      })
    }

    req.supabase = supabase
    req.user = user
    next()

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// Allowed book fields
const getBookFields = (body) => {
  const fields = {}

  for (const key of [
    'title',
    'isbn',
    'category_id',
    'description'
  ]) {
    if (body[key] !== undefined) {
      fields[key] = body[key]
    }
  }

  return fields
}

/**
 * @swagger
 * /api/v1/health:
 *   get:
 *     summary: Check API health
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: API is running successfully
 */
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'BookVault API is running'
  })
})

// Root route
app.get('/', (req, res) => {
  res.send('Welcome to BookVault REST API')
})

/**
 * @swagger
 * /api/v1/books:
 *   get:
 *     summary: Retrieve all books
 *     tags: [Books]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of books retrieved successfully
 *       401:
 *         description: Authentication required
 *       500:
 *         description: Server error
 */
app.get('/api/v1/books', authenticateUser, async (req, res) => {
  const { data, error } = await req.supabase
    .from('books')
    .select('*')

  if (error) {
    console.error('GET BOOKS ERROR:', error.message)
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }

  res.status(200).json({
    success: true,
    data
  })
})

/**
 * @swagger
 * /api/v1/books/{id}:
 *   get:
 *     summary: Retrieve a book by ID
 *     tags: [Books]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The ID of the book
 *     responses:
 *       200:
 *         description: Book retrieved successfully
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Book not found
 *       500:
 *         description: Server error
 */
app.get('/api/v1/books/:id', authenticateUser, async (req, res) => {
  const { data, error } = await req.supabase
    .from('books')
    .select('*')
    .eq('id', req.params.id)
    .maybeSingle()

  if (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }

  if (!data) {
    return res.status(404).json({
      success: false,
      message: 'Book not found'
    })
  }

  res.status(200).json({
    success: true,
    data
  })
})

/**
 * @swagger
 * /api/v1/books:
 *   post:
 *     summary: Create a new book
 *     tags: [Books]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *                 example: Introduction to Programming
 *               isbn:
 *                 type: string
 *                 example: "9781234567890"
 *               category_id:
 *                 type: integer
 *                 example: 1
 *               description:
 *                 type: string
 *                 example: A beginner programming book
 *     responses:
 *       201:
 *         description: Book created successfully
 *       400:
 *         description: Book title is required
 *       401:
 *         description: Authentication required
 *       500:
 *         description: Server error
 */
app.post('/api/v1/books', authenticateUser, async (req, res) => {
  const fields = getBookFields(req.body)

  if (!fields.title || !fields.title.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Book title is required'
    })
  }

  const { data, error } = await req.supabase
    .from('books')
    .insert(fields)
    .select()
    .single()

  if (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }

  res.status(201).json({
    success: true,
    message: 'Book created successfully',
    data
  })
})

/**
 * @swagger
 * /api/v1/books/{id}:
 *   put:
 *     summary: Update an existing book
 *     tags: [Books]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The ID of the book
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: Updated Book Title
 *               isbn:
 *                 type: string
 *                 example: "9781234567890"
 *               category_id:
 *                 type: integer
 *                 example: 1
 *               description:
 *                 type: string
 *                 example: Updated book description
 *     responses:
 *       200:
 *         description: Book updated successfully
 *       400:
 *         description: No book fields provided
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Book not found
 *       500:
 *         description: Server error
 */
app.put('/api/v1/books/:id', authenticateUser, async (req, res) => {
  const fields = getBookFields(req.body)

  if (Object.keys(fields).length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Provide at least one book field to update'
    })
  }

  const { data, error } = await req.supabase
    .from('books')
    .update(fields)
    .eq('id', req.params.id)
    .select()
    .maybeSingle()

  if (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }

  if (!data) {
    return res.status(404).json({
      success: false,
      message: 'Book not found or update not permitted'
    })
  }

  res.status(200).json({
    success: true,
    message: 'Book updated successfully',
    data
  })
})

/**
 * @swagger
 * /api/v1/books/{id}:
 *   delete:
 *     summary: Delete a book by ID
 *     tags: [Books]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The ID of the book
 *     responses:
 *       200:
 *         description: Book deleted successfully 
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Book not found or deletion not permitted
 *       500:
 *         description: Server error
 */
app.delete('/api/v1/books/:id', authenticateUser, async (req, res) => {
  const { data, error } = await req.supabase
    .from('books')
    .delete()
    .eq('id', req.params.id)
    .select()
    .maybeSingle()

  if (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }

  if (!data) {
    return res.status(404).json({
      success: false,
      message: 'Book not found or deletion not permitted'
    })
  }

  res.status(200).json({
    success: true,
    message: 'Book deleted successfully',
    data
  })
})

// Start server
app.listen(PORT, () => {
  console.log(`BookVault API running on port ${PORT}`)
})
