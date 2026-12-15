import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'
import './Admin.css'

const logos = import.meta.glob('../../assets/blanta-team-*.svg', { eager: true, import: 'default' })
const colors = {
  'ceinture-doree.png': 'yellow',
  'goelo.png': 'green',
  'mer-iroise.png': 'blue',
  'cornouaille.png': 'red',
  'megalithes.png': 'purple',
  'granite-rose.png': 'pink',
}

async function request(path, method = 'GET', body = {}) {
  const response = await fetch('/api/auth/sessions' + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: method === 'GET' ? undefined : JSON.stringify(body),
  })
  if (response.status === 401) {
    window.location.replace('/admin/login')
    return
  }
  if (!response.ok) throw new Error('Impossible de mettre à jour la séance.')
  if (response.status !== 204) return response.json()
}

async function loadSession(id) {
  const { sessions, teams } = await request('')
  const selected = id ?? sessions[0]?.id
  const scores = selected ? await request('/' + selected) : []
  return { sessions, teams, selected, scores }
}

function Admin() {
  const { user, logout } = useAuth()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(true)
  const [data, setData] = useState({ sessions: [], teams: [], scores: [] })
  const { sessions, teams, selected, scores } = data

  useEffect(() => {
    let active = true
    loadSession()
      .then(result => active && setData(result))
      .catch(err => active && setError(err.message))
      .finally(() => active && setBusy(false))
    return () => { active = false }
  }, [])

  async function update(action) {
    setBusy(true)
    setError('')
    try {
      const id = await action()
      setData(await loadSession(id ?? selected))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function changeTeam(id, method, delta) {
    update(() => request('/' + selected + '/teams/' + id, method, { delta }))
  }

  const available = teams.filter(team => !scores.some(row => row.id === team.id))

  return (
    <main className="container d-flex flex-column my-5">
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
        <div>
          <h1 className="mb-1">Espace Administration</h1>
          <p className="text-muted mb-0">Connecté en tant que {user.email}</p>
        </div>
        <button className="btn btn-outline-dark" onClick={() => logout().catch(err => setError(err.message))}>Se déconnecter</button>
      </div>
      {error && <p role="alert">{error}</p>}
      <hr />
      <fieldset className="mb-3" disabled={busy}>
        <legend>Séance</legend>
        <section className="d-flex flex-row">
          <div className="col-6 me-5">
            <select className="form-select me-3" aria-label="Séance" value={selected ?? ''} disabled={!sessions.length}
              onChange={event => update(() => Number(event.target.value))}>
              {!sessions.length && <option value="">Aucune séance</option>}
              {sessions.map(session => (
                <option key={session.id} value={session.id}>Séance {session.id}</option>
              ))}
            </select>
          </div>
          <button className="btn btn-outline-dark" onClick={() => update(async () => (await request('', 'POST')).id)}>
            Créer une séance
          </button>
        </section>
      </fieldset>

      <fieldset className="d-flex flex-column" disabled={busy}>
        <legend>Équipes</legend>
        {!selected && !busy && <p>Créez une séance pour attribuer des points.</p>}
        {scores.map(({ id, score }) => {
          const team = teams.find(item => item.id === id)
          const logo = logos['../../assets/blanta-team-' + colors[team.logo] + '.svg']
          const css = 'team ' + colors[team.logo] + ' mb-2'
          return (
            <article className={css} key={id} aria-label={team.name}>
              <div className="team-logo mt-auto me-3">
                {logo && <img src={logo} width="80" height="80" alt="" />}
              </div>
              <span className="team-name">{team.name}</span>{' '}
              <section className="team-management ms-auto">
                <output className="me-4">{score} points</output>
                <button className="btn btn-outline-dark me-1" onClick={() => changeTeam(id, 'PATCH', -1)}>−1</button>
                <button className="btn btn-outline-dark me-3" onClick={() => changeTeam(id, 'PATCH', 1)}>+1</button>
                <button className="btn btn-outline-dark me-2" onClick={() => {
                  if (window.confirm('Retirer ' + team.name + ' et ses points de cette séance ?')) {
                    changeTeam(id, 'DELETE')
                  }
                }}>Retirer</button>
              </section>
              <div className="team-bg"></div>
              <div className="management-bg"></div>
            </article>
          )
        })}
        {selected && available.map(team => (
          <button className="btn btn-outline-dark col-4 mt-5" key={team.id} onClick={() => changeTeam(team.id, 'PUT')}>
            Ajouter {team.name}
          </button>
        ))}
      </fieldset>
    </main>
  )
}

export default Admin
