
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../services/supabase'

function Navbar() {
  const navigate = useNavigate()

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/')
  }

  return (
    <nav style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '18px 30px',
      backgroundColor: '#1e293b',
      color: 'white'
    }}>
      <h2>BookVault</h2>

      <div style={{
        display: 'flex',
        gap: '20px',
        alignItems: 'center'
      }}>
        <Link to="/dashboard" style={{ color: 'white' }}>Dashboard</Link>
        <Link to="/books" style={{ color: 'white' }}>Books</Link>
        <Link to="/borrowings" style={{ color: 'white' }}>Borrowings</Link>
        <Link to="/profile" style={{ color: 'white' }}>Profile</Link>

        <button onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  )
}

export default Navbar
