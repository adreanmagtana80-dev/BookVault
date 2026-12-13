
import { useEffect, useState } from 'react'
import { supabase } from '../services/supabase'

function AdminDashboard() {
  const [requests, setRequests] = useState([])
const [returnedBooks, setReturnedBooks] = useState([])
const [history, setHistory] = useState([])
const [overdueBooks, setOverdueBooks] = useState([])
const [stats, setStats] = useState({
  totalBooks: 0,
  totalStudents: 0,
  pending: 0,
  approved: 0,
  returned: 0,
  overdue: 0
})
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    loadRequests()
  }, [])

  async function loadRequests() {
    const { data, error } = await supabase
      .from('borrow_transactions')
      .select(`
  *,
  profiles:member_id (full_name, email),
  book_copies:copy_id (
    copy_code,
    books:book_id (title)
  )
`)  
      .eq('status', 'pending')
      .order('borrow_date', { ascending: false })

    if (error) {
      setMessage(error.message)
    } else {
      setRequests(data || [])
    }
const { data: returnedData, error: returnedError } = await supabase
  .from('borrow_transactions')
  .select(`
    *,
    profiles:member_id (full_name, email),
    book_copies:copy_id (
      copy_code,
      books:book_id (title)
    )
  `)
  .eq('status', 'approved')
  .order('borrow_date', { ascending: false })

if (returnedError) {
  setMessage(returnedError.message)
} else {
  setReturnedBooks(returnedData || [])
}const { data: historyData, error: historyError } = await supabase
  .from('borrow_transactions')
  .select(`
    *,
    profiles:member_id (full_name, email),
    book_copies:copy_id (
      copy_code,
      books:book_id (title)
    )
  `)
  .order('borrow_date', { ascending: false })

if (historyError) {
  setMessage(historyError.message)
} else {
  setHistory(historyData || [])
  const today = new Date()
const localToday = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, '0'),
  String(today.getDate()).padStart(2, '0')
].join('-')

const overdue = (historyData || []).filter(
  (item) => item.status === 'approved' && item.due_date < localToday
)

setOverdueBooks(overdue)
const { count: totalBooks } = await supabase
  .from('books')
  .select('*', { count: 'exact', head: true })

const { count: totalStudents } = await supabase
  .from('profiles')
  .select('*', { count: 'exact', head: true })
  .eq('role', 'student')

setStats({
  totalBooks: totalBooks || 0,
  totalStudents: totalStudents || 0,
  pending: (historyData || []).filter(
    (item) => item.status === 'pending'
  ).length,
  approved: (historyData || []).filter(
    (item) => item.status === 'approved'
  ).length,
  returned: (historyData || []).filter(
    (item) => item.status === 'returned'
  ).length,
  overdue: overdue.length
})
}
    setLoading(false)
  }
  async function handleApprove(requestId) {
  setProcessing(true)
  setMessage('')

  const { error } = await supabase.rpc(
    'approve_borrow_request',
    { request_id: requestId }
  )

  if (error) {
    setMessage(error.message)
  } else {
    setMessage('Book request approved successfully!')
    await loadRequests()
  }

  setProcessing(false)
}
async function handleReturn(requestId) {
  setProcessing(true)
  setMessage('')

  const { error } = await supabase.rpc(
    'return_borrowed_book',
    { request_id: requestId }
  )

  if (error) {
    setMessage(error.message)
  } else {
    setMessage('Book returned successfully!')
    await loadRequests()
  }

  setProcessing(false)
}

  return (
    <div style={{ padding: '30px' }}>
      <h1>Admin Dashboard</h1>
      <h2>Dashboard Statistics</h2>

<div style={{
  display: 'flex',
  gap: '15px',
  flexWrap: 'wrap',
  margin: '20px 0'
}}>
  <div>
    <h3>Total Books</h3>
    <p>{stats.totalBooks}</p>
  </div>

  <div>
    <h3>Total Students</h3>
    <p>{stats.totalStudents}</p>
  </div>

  <div>
    <h3>Pending Requests</h3>
    <p>{stats.pending}</p>
  </div>

  <div>
    <h3>Approved</h3>
    <p>{stats.approved}</p>
  </div>

  <div>
    <h3>Returned</h3>
    <p>{stats.returned}</p>
  </div>

  <div>
    <h3>Overdue</h3>
    <p>{stats.overdue}</p>
  </div>
</div>
      <p>Pending Book Requests</p>

      {message && <p>{message}</p>}

      {loading ? (
        <p>Loading requests...</p>
      ) : requests.length === 0 ? (
        <p>No pending requests found.</p>
      ) : (
        <table border="1" cellPadding="10">
          <thead>
            <tr>
              <th>Request ID</th>
              <th>Student Name</th>
<th>Email</th>
<th>Book Title</th>
              <th>Borrow Date</th>
              <th>Due Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <tr key={request.id}>
                <td>{request.id}</td>
               <td>{request.profiles?.full_name || '-'}</td>
<td>{request.profiles?.email || '-'}</td>
<td>{request.book_copies?.books?.title || '-'}</td>
                <td>{request.borrow_date}</td>
                <td>{request.due_date}</td>
                <td>{request.status}</td>
<td>
  <button
    onClick={() => handleApprove(request.id)}
    disabled={processing}
  >
    {processing ? 'Processing...' : 'Approve'}
  </button>
</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
            <h2>Approved Borrowings</h2>

      {returnedBooks.length === 0 ? (
        <p>No approved borrowings found.</p>
      ) : (
        <table border="1" cellPadding="10">
          <thead>
            <tr>
              <th>Request ID</th>
              <th>Student Name</th>
              <th>Book Title</th>
              <th>Borrow Date</th>
              <th>Due Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {returnedBooks.map((request) => (
              <tr key={request.id}>
                <td>{request.id}</td>
                <td>{request.profiles?.full_name || '-'}</td>
                <td>{request.book_copies?.books?.title || '-'}</td>
                <td>{request.borrow_date}</td>
                <td>{request.due_date}</td>
                <td>
                  <button
                    onClick={() => handleReturn(request.id)}
                    disabled={processing}
                  >
                    Return Book
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <h2>Overdue Books</h2>

{overdueBooks.length === 0 ? (
  <p>No overdue books found.</p>
) : (
  <table border="1" cellPadding="10">
    <thead>
      <tr>
        <th>Request ID</th>
        <th>Student Name</th>
        <th>Book Title</th>
        <th>Due Date</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>
      {overdueBooks.map((item) => (
        <tr key={item.id}>
          <td>{item.id}</td>
          <td>{item.profiles?.full_name || '-'}</td>
          <td>{item.book_copies?.books?.title || '-'}</td>
          <td>{item.due_date}</td>
          <td>Overdue</td>
        </tr>
      ))}
    </tbody>
  </table>
)}
      <h2>Borrowing History</h2>

{history.length === 0 ? (
  <p>No borrowing history found.</p>
) : (
  <table border="1" cellPadding="10">
    <thead>
      <tr>
        <th>Request ID</th>
        <th>Student Name</th>
        <th>Email</th>
        <th>Book Title</th>
        <th>Borrow Date</th>
        <th>Due Date</th>
        <th>Return Date</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>
      {history.map((item) => (
        <tr key={item.id}>
          <td>{item.id}</td>
          <td>{item.profiles?.full_name || '-'}</td>
          <td>{item.profiles?.email || '-'}</td>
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

export default AdminDashboard
