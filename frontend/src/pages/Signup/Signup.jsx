import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import './Signup.css'
 
function Signup() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '', confirm: '', code: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
 
  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })
 
  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) return setError('Les mots de passe ne correspondent pas')
    setBusy(true)
    try {
      await register(form.email, form.password, form.code)
      navigate('/admin/login', { replace: true, state: { created: true } })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }
 
  return (
    <main className="container d-flex flex-column my-5 auth-page">
      <h1 className="text-center mb-3">Créer un compte admin</h1>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <form className="card p-4" onSubmit={handleSubmit}>
        <div className="mb-3">
          <label htmlFor="email" className="form-label">Adresse e-mail</label>
          <input id="email" type="email" className="form-control" autoComplete="username"
            value={form.email} onChange={update('email')} required />
        </div>
        <div className="mb-3">
          <label htmlFor="password" className="form-label">Mot de passe (10 caractères minimum)</label>
          <input id="password" type="password" className="form-control" autoComplete="new-password"
            minLength={10} value={form.password} onChange={update('password')} required />
        </div>
        <div className="mb-3">
          <label htmlFor="confirm" className="form-label">Confirmer le mot de passe</label>
          <input id="confirm" type="password" className="form-control" autoComplete="new-password"
            value={form.confirm} onChange={update('confirm')} required />
        </div>
        <div className="mb-4">
          <label htmlFor="code" className="form-label">Code d'invitation</label>
          <input id="code" type="password" className="form-control" autoComplete="off"
            value={form.code} onChange={update('code')} required />
        </div>
        <button className="btn btn-dark w-100" disabled={busy}>
          {busy ? 'Création…' : 'Créer le compte'}
        </button>
      </form>
      <p className="mt-4 text-center">
        Déjà un compte ? <Link to="/admin/login">Se connecter</Link>
      </p>
    </main>
  )
}
 
export default Signup