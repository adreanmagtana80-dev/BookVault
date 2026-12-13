
import { useEffect, useState } from 'react'
import { supabase } from '../services/supabase'

function Reports() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    loadReports()
  }, [])

  async function loadReports() {
    setLoading(true)
    setMessage('')

    const { data, error } = await supabase
      .from('borrow_transactions')
      .select(`
        id,
        borrow_date,
        due_date,
        return_date,
        status,
        member_id,
        copy_id,
        profiles:member_id(full_name, email),
        book_copies:copy_id(
          books:book_id(title)
        )
      `)
      .order('borrow_date', { ascending: false })

    if (error) {
      setMessage(error.message)
      setRecords([])
    } else {
      setRecords(data || [])
    }

    setLoading(false)
  }

  const total = records.length
  const pending = records.filter(r => r.status === 'pending').length
  const approved = records.filter(r => r.status === 'approved').length
  const returned = records.filter(r => r.status === 'returned').length

  return (
    <div className="reports-page">
      <h1>Reports</h1>
      <p>BookVault Borrowing Reports</p>

      <div className="report-stats">
        <h3>Total Borrowings: {total}</h3>
        <h3>Pending: {pending}</h3>
        <h3>Approved: {approved}</h3>
        <h3>Returned: {returned}</h3>
      </div>

      <h2>Borrowing History</h2>

      {loading ? (
        <p>Loading reports...</p>
      ) : message ? (
        <p>Error: {message}</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Student</th>
              <th>Book Title</th>
              <th>Borrow Date</th>
              <th>Due Date</th>
              <th>Return Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {records.map(record => (
              <tr key={record.id}>
                <td>{record.id}</td>
                <td>{record.profiles?.full_name || 'Unknown'}</td>
                <td>
                  {record.book_copies?.books?.title || 'Unknown'}
                </td>
                <td>{record.borrow_date}</td>
                <td>{record.due_date}</td>
                <td>{record.return_date || '-'}</td>
                <td>{record.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default Reports
