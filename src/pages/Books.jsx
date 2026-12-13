
import { useEffect, useState } from 'react'
import { supabase } from '../services/supabase'
import './Books.css'

function Books() {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [availability, setAvailability] = useState({})
  const [isAdmin, setIsAdmin] = useState(false)

  const [showForm, setShowForm] = useState(false)
  const [editingBook, setEditingBook] = useState(null)

  const [title, setTitle] = useState('')
  const [isbn, setIsbn] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [authorId, setAuthorId] = useState('')
const [authors, setAuthors] = useState([])
const [categories, setCategories] = useState([])
  const [copyCount, setCopyCount] = useState(1)
  const [saving, setSaving] = useState(false)
  const filteredBooks = books.filter((book) => {
  const search = searchTerm.toLowerCase()

  const matchesSearch =
    (book.title || '').toLowerCase().includes(search) ||
    (book.author || '').toLowerCase().includes(search) ||
    (book.category || '').toLowerCase().includes(search)

  const matchesCategory =
    selectedCategory === '' ||
    book.category_id === Number(selectedCategory)

  return matchesSearch && matchesCategory
})


  useEffect(() => {
    checkUserRole()
    loadBooks()
  }, [])

  async function checkUserRole() {
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return

    const { data, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle()

    if (!error && data?.role === 'admin') {
      setIsAdmin(true)
    }
  }

  
async function loadBooks() {
  setLoading(true)
  setMessage('')

  const [
    booksResult,
    copiesResult,
    authorsResult,
    bookAuthorsResult,
    categoriesResult
  ] = await Promise.all([
    supabase.from('books').select('*').order('id'),
    supabase.from('book_copies').select('book_id, status'),
    supabase.from('authors').select('id, name'),
    supabase.from('book_authors').select('book_id, author_id'),
    supabase.from('categories').select('id, name')
  ])

  const error =
    booksResult.error ||
    copiesResult.error ||
    authorsResult.error ||
    bookAuthorsResult.error ||
    categoriesResult.error

  if (error) {
    setMessage(error.message)
    setLoading(false)
    return
  }

  const authorsMap = {}
  authorsResult.data.forEach((author) => {
    authorsMap[author.id] = author.name
  })

  const categoriesMap = {}
  categoriesResult.data.forEach((category) => {
    categoriesMap[category.id] = category.name
  })

  const authorMap = {}
const authorIdMap = {}

bookAuthorsResult.data.forEach((item) => {
  authorMap[item.book_id] = authorsMap[item.author_id] || 'Unknown'
  authorIdMap[item.book_id] = item.author_id
})

  const copyMap = {}

  copiesResult.data.forEach((copy) => {
    if (!copyMap[copy.book_id]) {
      copyMap[copy.book_id] = []
    }
    copyMap[copy.book_id].push(copy.status)
  })
console.log('BOOKS FROM DATABASE:', booksResult.data)
console.log('TOTAL BOOKS:', booksResult.data.length)
  const updatedBooks = booksResult.data.map((book) => {
    const copies = copyMap[book.id] || []
    const availableCount = copies.filter(
      (status) => status === 'available'
    ).length

    let status = 'No Copies'

    if (availableCount > 0) {
      status = 'Available'
    } else if (copies.length > 0 && copies.every(
      (item) => item === 'borrowed'
    )) {
      status = 'Borrowed'
    } else if (copies.length > 0) {
      status = 'Unavailable'
    }

    return {
      ...book,
      author: authorMap[book.id] || 'Unknown',
      author_id: authorIdMap[book.id] || '',
      category: categoriesMap[book.category_id] || 'Uncategorized',
      status,
      availableCount
    }
  })
setAuthors(authorsResult.data || [])
setCategories(categoriesResult.data || [])
  setBooks(updatedBooks)

  const counts = {}
  updatedBooks.forEach((book) => {
    counts[book.id] = book.availableCount
  })
  setAvailability(counts)

  setLoading(false)
}

  function resetForm() {
    setTitle('')
    setIsbn('')
    setCategoryId('')
    setAuthorId('')
    setCopyCount(1)
    setEditingBook(null)
    setShowForm(false)
  }

  function openAddForm() {
    resetForm()
    setShowForm(true)
    setMessage('')
  }

  function openEditForm(book) {
    setEditingBook(book)
    setTitle(book.title || '')
    setIsbn(book.isbn || '')
    setCategoryId(book.category_id || '')
    setAuthorId(book.author_id || '')
    setCopyCount(1)
    setShowForm(true)
    setMessage('')
  }

  async function handleSaveBook(e) {
    e.preventDefault()
    setMessage('')

    if (!isAdmin) {
      setMessage('Only administrators can manage books.')
      return
    }

    if (!title.trim()) {
  setMessage('Please enter the book title.')
  return
}

if (!authorId) {
  setMessage('Please select an author.')
  return
}

if (!categoryId) {
  setMessage('Please select a category.')
  return
}

setSaving(true)

   const bookDetails = {
  title: title.trim(),
  isbn: isbn.trim() || null,
  category_id: Number(categoryId)
}

console.log('Selected Category ID:', categoryId)
console.log('Book Details:', bookDetails)

    if (editingBook) {
  const { error } = await supabase
    .from('books')
    .update(bookDetails)
    .eq('id', editingBook.id)

  if (error) {
    setMessage(error.message)
  } else {
    const { error: deleteAuthorError } = await supabase
      .from('book_authors')
      .delete()
      .eq('book_id', editingBook.id)

    if (deleteAuthorError) {
      setMessage(deleteAuthorError.message)
    } else {
      const { error: authorError } = await supabase
        .from('book_authors')
        .insert({
          book_id: editingBook.id,
          author_id: Number(authorId)
        })

      if (authorError) {
        setMessage(authorError.message)
      } else {
        setMessage('Book updated successfully!')
        resetForm()
        await loadBooks()
      }
    }
  }
} else {
  const numberOfCopies = Number(copyCount)

      if (!Number.isInteger(numberOfCopies) || numberOfCopies < 1) {
        setMessage('Enter a valid number of copies (at least 1).')
        setSaving(false)
        return
      }

      const { data: newBook, error } = await supabase
        .from('books')
        .insert(bookDetails)
        .select()
        .single()

      if (error) {
  setMessage(error.message)
} else {
  const { error: authorError } = await supabase
    .from('book_authors')
    .insert({
      book_id: newBook.id,
      author_id: Number(authorId)
    })

  if (authorError) {
    setMessage(
      `Book was added, but author could not be saved: ${authorError.message}`
    )
    setSaving(false)
    return
  }

  const newCopies = Array.from(
  { length: numberOfCopies },
  (_, index) => ({
    book_id: newBook.id,
    copy_code: `BK-${newBook.id}-${String(index + 1).padStart(3, '0')}`,
    status: 'available'
  })
)

        const { error: copiesError } = await supabase
          .from('book_copies')
          .insert(newCopies)

        if (copiesError) {
          setMessage(
            `Book was added, but its copies could not be created: ${copiesError.message}`
          )
          await loadBooks()
        } else {
          setMessage('Book added successfully!')
          resetForm()
          await loadBooks()
        }
      }
    }

    setSaving(false)
  }

  async function handleDeleteBook(book) {
    if (!isAdmin) {
      setMessage('Only administrators can delete books.')
      return
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${book.title}"?`
    )

    if (!confirmed) return

    setMessage('')

    // Find all copies belonging to this book.
    const { data: copies, error: copiesError } = await supabase
      .from('book_copies')
      .select('id')
      .eq('book_id', book.id)

    if (copiesError) {
      setMessage(copiesError.message)
      return
    }

    const copyIds = (copies || []).map((copy) => copy.id)

    // Keep the book if any borrowing record refers to its copies.
    if (copyIds.length > 0) {
      const { data: transactions, error: transactionError } =
        await supabase
          .from('borrow_transactions')
          .select('id')
          .in('copy_id', copyIds)
          .limit(1)

      if (transactionError) {
        setMessage(transactionError.message)
        return
      }

      if (transactions && transactions.length > 0) {
        setMessage(
          'This book cannot be deleted because it has borrowing records.'
        )
        return
      }

      const { error: deleteCopiesError } = await supabase
        .from('book_copies')
        .delete()
        .eq('book_id', book.id)

      if (deleteCopiesError) {
        setMessage(deleteCopiesError.message)
        return
      }
    }

    const { error } = await supabase
      .from('books')
      .delete()
      .eq('id', book.id)

    if (error) {
      setMessage(error.message)
    } else {
      setMessage('Book deleted successfully!')
      await loadBooks()
    }
  }

  async function handleBorrow(bookId) {
    setMessage('')

    const { data: { user }, error: userError } =
      await supabase.auth.getUser()

    if (userError || !user) {
      setMessage('Please log in first.')
      return
    }

    const { data: existingRequests, error: requestError } =
      await supabase
        .from('borrow_transactions')
        .select(`
          status,
          book_copies:copy_id (book_id)
        `)
        .eq('member_id', user.id)
        .in('status', ['pending', 'approved'])

    if (requestError) {
      setMessage(requestError.message)
      return
    }

    const alreadyRequested = existingRequests.some(
      (request) => request.book_copies?.book_id === bookId
    )

    if (alreadyRequested) {
      setMessage(
        'You already have a pending or approved request for this book.'
      )
      return
    }

    const { data: copy, error: copyError } = await supabase
      .from('book_copies')
      .select('id')
      .eq('book_id', bookId)
      .eq('status', 'available')
      .limit(1)
      .maybeSingle()

    if (copyError || !copy) {
      setMessage('No available copy found.')
      return
    }

    const borrowDate = new Date()
    const dueDate = new Date()
    dueDate.setDate(dueDate.getDate() + 7)

    const { error: borrowError } = await supabase
      .from('borrow_transactions')
      .insert({
        member_id: user.id,
        copy_id: copy.id,
        borrow_date: borrowDate.toISOString().split('T')[0],
        due_date: dueDate.toISOString().split('T')[0],
        status: 'pending'
      })

    if (borrowError) {
      setMessage(borrowError.message)
      return
    }

    setMessage(
      'Book request submitted successfully! Waiting for admin approval.'
    )
  }

  return (
    <div className="books-container">
      <h1>Books</h1>
      <p>BookVault Library Collection</p>

      <select
  className="books-category-filter"
  value={selectedCategory}
  onChange={(e) => setSelectedCategory(e.target.value)}
>
  <option value="">All Categories</option>
  {categories.map((category) => (
    <option key={category.id} value={category.id}>
      {category.name}
    </option>
  ))}
</select>

      {isAdmin && (
        <button onClick={openAddForm}>
          + Add New Book
        </button>
      )}

      {message && <p>{message}</p>}

      {showForm && isAdmin && (
        <form onSubmit={handleSaveBook} className="book-form">
          <h2>{editingBook ? 'Edit Book' : 'Add New Book'}</h2>

          <label>Book Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <label>ISBN</label>
          <input
            type="text"
            value={isbn}
            onChange={(e) => setIsbn(e.target.value)}
          />

          <label>Author</label>
<select
  value={authorId}
  onChange={(e) => setAuthorId(e.target.value)}
  required
>
  <option value="">Select Author</option>
  {authors.map((author) => (
    <option key={author.id} value={author.id}>
      {author.name}
    </option>
  ))}
</select>

<label>Category</label>
<select
  value={categoryId}
  onChange={(e) => setCategoryId(e.target.value)}
  required
>
  <option value="">Select Category</option>
  {categories.map((category) => (
    <option key={category.id} value={category.id}>
      {category.name}
    </option>
  ))}
</select>

          {!editingBook && (
            <>
              <label>Number of Copies</label>
              <input
                type="number"
                min="1"
                value={copyCount}
                onChange={(e) => setCopyCount(e.target.value)}
                required
              />
            </>
          )}

          <button type="submit" disabled={saving}>
            {saving
              ? 'Saving...'
              : editingBook
                ? 'Update Book'
                : 'Add Book'}
          </button>

          <button type="button" onClick={resetForm}>
            Cancel
          </button>
        </form>
      )}

      {loading ? (
        <p>Loading books...</p>
      ) : filteredBooks.length === 0 ? (
        <p>No matching books found.</p>
      ) : (
        
<table className="books-table">
  <thead>
    <tr>
      <th>Book Title</th>
      <th>Author</th>
      <th>Category</th>
      <th>Status</th>
      <th>Action</th>
    </tr>
  </thead>

  <tbody>
    {filteredBooks.map((book) => (
      <tr key={book.id}>
        <td>{book.title}</td>
        <td>{book.author}</td>
        <td>{book.category}</td>
        <td>{book.status}</td>
        <td>
          {isAdmin ? (
            <>
              <button onClick={() => openEditForm(book)}>Edit</button>
              <button onClick={() => handleDeleteBook(book)}>Delete</button>
            </>
          ) : (
            <button
              onClick={() => handleBorrow(book.id)}
              disabled={book.availableCount === 0}
            >
              Borrow Book
            </button>
          )}
        </td>
      </tr>
    ))}
  </tbody>
</table>
      )}
    </div>
  )
}

export default Books
