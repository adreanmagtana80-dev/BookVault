
import { useEffect, useState } from 'react'
import { supabase } from '../services/supabase'

function Profile() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadProfile() {
      const {
        data: { user },
        error: userError
      } = await supabase.auth.getUser()

      if (userError || !user) {
        setError('Please log in to view your profile.')
        setLoading(false)
        return
      }

      const { data, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (profileError) {
        setError(profileError.message)
      } else {
        setProfile(data)
      }

      setLoading(false)
    }

    loadProfile()
  }, [])

  if (loading) return <p>Loading profile...</p>
  if (error) return <p>{error}</p>
  if (!profile) return <p>Profile not found.</p>

  return (
    <div style={{ padding: '30px' }}>
      <h1>My Profile</h1>
      <p>BookVault Account Information</p>

      <div style={{
        border: '1px solid #ddd',
        padding: '20px',
        borderRadius: '8px',
        maxWidth: '500px'
      }}>
        <h2>Personal Information</h2>

        <p><strong>Full Name:</strong> {profile.full_name}</p>
        <p><strong>Email:</strong> {profile.email}</p>
        <p><strong>Role:</strong> {profile.role}</p>
        <p><strong>Account ID:</strong> {profile.id}</p>
      </div>
    </div>
  )
}

export default Profile
