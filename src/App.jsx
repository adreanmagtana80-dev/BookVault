
import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { supabase } from './services/supabase'

import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Books from './pages/Books'
import Borrowings from './pages/Borrowings'
import Profile from './pages/Profile'
import AdminDashboard from './pages/AdminDashboard'
import Members from './pages/Members'
import Reports from './pages/Reports'

function AdminRoute({ children }) {
  const [isAdmin, setIsAdmin] = useState(null)

  useEffect(() => {
    async function checkAdmin() {
      const { data: { user }, error } = await supabase.auth.getUser()

      if (error || !user) {
        setIsAdmin(false)
        return
      }

      const { data, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

      setIsAdmin(!profileError && data?.role === 'admin')
    }

    checkAdmin()
  }, [])

  if (isAdmin === null) return <p>Checking admin access...</p>

  return isAdmin ? children : <Navigate to="/dashboard" replace />
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/books" element={<Books />} />
        <Route path="/borrowings" element={<Borrowings />} />
        <Route path="/profile" element={<Profile />} />
        <Route
  path="/admin"
  element={
    <AdminRoute>
      <AdminDashboard />
    </AdminRoute>
  }
/>

<Route
  path="/reports"
  element={
    <AdminRoute>
      <Reports />
    </AdminRoute>
  }
/>
        <Route path="/members" element={<Members />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
