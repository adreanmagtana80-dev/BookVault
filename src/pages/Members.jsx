
import { useEffect, useState } from 'react'
import { supabase } from '../services/supabase'

function Members() {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    loadMembers()
  }, [])

  async function loadMembers() {
    setLoading(true)
    setMessage('')

    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, email, role')
      .order('full_name', { ascending: true })

    if (error) {
      setMessage(error.message)
      setMembers([])
    } else {
      setMembers(data || [])
    }

    setLoading(false)
  }

  return (
    <div className="members-page">
      <h1>Members</h1>
      <p>BookVault Registered Members</p>

      <h3>Total Members: {members.length}</h3>

      {loading ? (
        <p>Loading members...</p>
      ) : message ? (
        <p>{message}</p>
      ) : members.length === 0 ? (
        <p>No members found.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Full Name</th>
              <th>Email</th>
              <th>Role</th>
            </tr>
          </thead>

          <tbody>
            {members.map((member) => (
              <tr key={member.id}>
                <td>{member.full_name || 'No Name'}</td>
                <td>{member.email || 'No Email'}</td>
                <td>{member.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default Members
