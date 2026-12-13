
import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../services/supabase'
import './Dashboard.css'

function Dashboard() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [totalBooks, setTotalBooks] = useState(0)
const [availableBooks, setAvailableBooks] = useState(0)
const [borrowedBooks, setBorrowedBooks] = useState(0)
const [totalBorrowings, setTotalBorrowings] = useState(0)
const [pendingRequests, setPendingRequests] = useState(0)
const [approvedBooks, setApprovedBooks] = useState(0)
const [returnedBooks, setReturnedBooks] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    async function loadProfile() {
      const { data: { user }, error } = await supabase.auth.getUser()

      if (error || !user) {
        navigate('/')
        return
      }

      const { data, error: profileError } = await supabase
        .from('profiles')
        .select('full_name, email, role')
        .eq('id', user.id)
        .single()

      if (profileError) {
  console.error(profileError.message)
} else {
  setProfile(data)
}

// Load total books
const { count: total, error: totalError } = await supabase
  .from('books')
  .select('*', { count: 'exact', head: true })

console.log('Total Books:', total)
console.log('Total Books Error:', totalError)

// Load available book copies   
const { count: available, error: availableError } = await supabase
  .from('book_copies')
  .select('*', { count: 'exact', head: true })
  .eq('status', 'available')

console.log('Available Books:', available)
console.log('Available Books Error:', availableError)
// Load borrowed book copies
const { count: borrowed } = await supabase
  .from('book_copies')
  .select('*', { count: 'exact', head: true })
  .eq('status', 'borrowed')

setTotalBooks(total || 0)
setAvailableBooks(available || 0)
setBorrowedBooks(borrowed || 0)
// Load student's borrowing records
const { data: borrowData, error: borrowError } = await supabase
  .from('borrow_transactions')
  .select('status')
  .eq('member_id', user.id)

if (borrowError) {
  console.error(borrowError.message)
} else {
  const records = borrowData || []

  setTotalBorrowings(records.length)

  setPendingRequests(
    records.filter((item) => item.status === 'pending').length
  )

  setApprovedBooks(
    records.filter((item) => item.status === 'approved').length
  )

  setReturnedBooks(
    records.filter((item) => item.status === 'returned').length
  )
}
setLoading(false)
    }

    loadProfile()
  }, [navigate])

  async function handleLogout() {
  const { error } = await supabase.auth.signOut()

  if (error) {
    console.error('Logout error:', error.message)
    alert('Logout failed. Please try again.')
    return
  }

  navigate('/', { replace: true })
}

  if (loading) return <p>Loading dashboard...</p>
  if (!profile) return <p>Unable to load profile.</p>

  return (
    <div className="dashboard-container">

      <aside className="sidebar">
        <h2>BookVault</h2>
        <p>LIBRARY MANAGEMENT</p>

        
<Link to="/dashboard" className="active">
  Dashboard
</Link>

<Link to="/books">Books</Link>

{profile.role === 'admin' ? (
  <>
    <Link to="/members">Members</Link>
    <Link to="/admin">Admin Dashboard</Link>
    <Link to="/reports">Reports</Link>
    <Link to="/profile">My Profile</Link>
  </>
) : (
  <>
    <Link to="/borrowings">My Borrowings</Link>
    <Link to="/profile">My Profile</Link>
  </>
)}

      </aside>

      <main className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome to your library management system.</p>
          </div>

          <button
            className="logout-button"
            onClick={handleLogout}
          >
            Sign Out
          </button>
        </header>

        <section className="dashboard-welcome">
          <h2>Welcome, {profile.full_name}!</h2>
          <p>Email: {profile.email}</p>
          <p>Role: {profile.role}</p>
        </section>

        <section className="stats-grid">
  <div className="stat-card">
    <h3>Total Books</h3>
    <h2>{totalBooks}</h2>
  </div>

  <div className="stat-card">
    <h3>Available Books</h3>
    <h2>{availableBooks}</h2>
  </div>

  <div className="stat-card">
    <h3>Borrowed Books</h3>
    <h2>{borrowedBooks}</h2>
  </div>
</section>
<section className="stats-grid">
          <div className="stat-card">
            <h3>Total Borrowings</h3>
            <h2>{totalBorrowings}</h2>
          </div>

          <div className="stat-card">
            <h3>Pending Requests</h3>
            <h2>{pendingRequests}</h2>
          </div>

          <div className="stat-card">
            <h3>Approved Books</h3>
            <h2>{approvedBooks}</h2>
          </div>

          <div className="stat-card">
            <h3>Returned Books</h3>
            <h2>{returnedBooks}</h2>
          </div>
        </section>

      </main>   


    </div>
  )
}

export default Dashboard
