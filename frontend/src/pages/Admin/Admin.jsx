import { useState } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'
import './Admin.css'
 
function Admin() {
  const [error, setError] = useState('')
  const { user, logout } = useAuth()
 
  return (
    <main className="container my-5">
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
        <div>
          <h1 className="h3 mb-1">Administration</h1>
          <p className="text-muted mb-0">Connecté en tant que {user.email}</p>
        </div>
        <button className="btn btn-outline-dark" onClick={() => logout().catch(err => setError(err.message))}>Se déconnecter</button>
      </div>
      {error && <p role="alert">{error}</p>}
    </main>
  )
}
 
export default Admin
 