import { useEffect, useState } from 'react'
import { supabase } from '../services/supabase'

function Borrowings() {
  const [borrowings, setBorrowings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const pendingCount = borrowings.filter(
  (item) => item.status === 'pending'
).length

const approvedCount = borrowings.filter(
  (item) => item.status === 'approved'
).length

const returnedCount = borrowings.filter(
  (item) => item.status === 'returned'
).length

  useEffect(() => {
    async function loadBorrowings() {
      const {
        data: { user },
        error: userError
      } = await supabase.auth.getUser()

      if (userError || !user) {
        setError('Please log in to view your borrowings.')
        setLoading(false)
        return
      }

      const { data, error: borrowError } = await supabase
        .from('borrow_transactions')
.select(`
  *,
  book_copies:copy_id (
    copy_code,
    books:book_id (title)
  )
`)
        .eq('member_id', user.id)
        .order('borrow_date', { ascending: false })

      if (borrowError) {
        console.error(borrowError.message)
        setError(borrowError.message)
      } else {
        setBorrowings(data || [])
      }

      setLoading(false)
    }

    loadBorrowings()
  }, [])

  return (
    <div style={{ padding: '30px' }}>
      <h1>My Borrowings</h1>
      {!loading && !error && (
  <div style={{
    display: 'flex',
    gap: '20px',
    flexWrap: 'wrap',
    margin: '20px 0'
  }}>
    <div>
      <h3>Total Records</h3>
      <p>{borrowings.length}</p>
    </div>

    <div>
      <h3>Pending</h3>
      <p>{pendingCount}</p>
    </div>

    <div>
      <h3>Approved</h3>
      <p>{approvedCount}</p>
    </div>

    <div>
      <h3>Returned</h3>
      <p>{returnedCount}</p>
    </div>
  </div>
)}
      <p>BookVault Borrowing Records</p>

      {loading ? (
        <p>Loading borrowings...</p>
      ) : error ? (
        <p>{error}</p>
      ) : borrowings.length === 0 ? (
        <p>No borrowing records found.</p>
      ) : (
        <table border="1" cellPadding="10">
          <thead>
            <tr>
              <th>ID</th>
              <th>Book Title</th>
              <th>Borrow Date</th>
              <th>Due Date</th>
              <th>Return Date</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {borrowings.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.book_copies?.books?.title || '-'}</td>
                <td>{item.borrow_date}</td>
                <td>{item.due_date}</td>
                <td>{item.return_date || '-'}</td>
                <td>{item.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default Borrowings