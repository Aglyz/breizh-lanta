const express = require('express')
const bcrypt = require('bcryptjs')
const { rateLimit } = require('express-rate-limit')
const { randomBytes, createHash, timingSafeEqual } = require('node:crypto')

const COOKIE = 'admin_session'
const SIGNUP_CODE = process.env.ADMIN_SIGNUP_CODE
const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.COOKIE_SECURE === 'true',
}
const digest = token => createHash('sha256').update(token).digest('hex')

module.exports = function authRouter(pool) {
  const safeEqual = (a, b) => {
    const A = Buffer.from(String(a))
    const B = Buffer.from(String(b))
    return A.length === B.length && timingSafeEqual(A, B)
  }

  const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20 })
  const router = express.Router()
  router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store')
    if (req.method === 'POST' && !req.is('application/json')) return res.sendStatus(415)
    next()
  })

  router.post('/register', limiter, async (req, res) => {
    const { email, password, code } = req.body ?? {}
    if (!SIGNUP_CODE || typeof code !== 'string' || !safeEqual(code ?? '', SIGNUP_CODE))
      return res.status(403).json({ error: "Code d'invitation invalide" })
    if (typeof email !== 'string' || email.length > 255 || !/^\S+@\S+\.\S+$/.test(email))
      return res.status(400).json({ error: 'Adresse e-mail invalide' })
    if (typeof password !== 'string' || password.length < 10)
      return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 10 caractères' })

    try {
      if (bcrypt.truncates(password)) return res.status(400).json({ error: 'Mot de passe trop long (72 octets maximum)' })
      const hash = await bcrypt.hash(password, 12)
      await pool.execute('INSERT INTO admins (email, password_hash) VALUES (?, ?)', [
        email.trim().toLowerCase(),
        hash,
      ])
      res.status(201).json({ ok: true })
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY')
        return res.status(409).json({ error: 'Un compte existe déjà avec cet e-mail' })
      console.error(err.code)
      res.status(500).json({ error: 'Erreur serveur' })
    }
  })

  router.post('/login', limiter, async (req, res) => {
    const { email, password } = req.body ?? {}
    if (typeof email !== 'string' || typeof password !== 'string')
      return res.status(400).json({ error: 'E-mail et mot de passe requis' })

    try {
      const [rows] = await pool.execute('SELECT id, email, password_hash FROM admins WHERE email = ?', [
        email.trim().toLowerCase(),
      ])
      const admin = rows[0]
      const ok = admin && !bcrypt.truncates(password) && (await bcrypt.compare(password, admin.password_hash))
      if (!ok) return res.status(401).json({ error: 'E-mail ou mot de passe incorrect' })

      const token = randomBytes(32).toString('hex')
      await pool.query('DELETE FROM admin_sessions WHERE expires_at <= NOW()')
      await pool.execute(
        'INSERT INTO admin_sessions VALUES (?, ?, NOW() + INTERVAL 7 DAY)',
        [digest(token), admin.id]
      )
      res.cookie(COOKIE, token, { ...cookieOptions, maxAge: 7 * 86400000 })
      res.json({ id: admin.id, email: admin.email })
    } catch (err) {
      console.error(err.code)
      res.status(500).json({ error: 'Erreur serveur' })
    }
  })

  router.post('/logout', async (req, res) => {
    const token = req.cookies[COOKIE]
    if (typeof token === 'string') {
      await pool.execute('DELETE FROM admin_sessions WHERE token_hash = ?', [digest(token)])
    }
    res.clearCookie(COOKIE, cookieOptions).json({ ok: true })
  })

  async function currentAdmin(req) {
    const token = req.cookies[COOKIE]
    if (typeof token !== 'string') return null
    const [rows] = await pool.execute(
      'SELECT id, email FROM admins JOIN admin_sessions ON admins.id = admin_id WHERE token_hash = ? AND expires_at > NOW()',
      [digest(token)]
    )
    return rows[0] || null
  }

  router.get('/me', async (req, res) => res.json(await currentAdmin(req)))

  router.use('/sessions', async (req, res, next) => {
    req.admin = await currentAdmin(req)
    if (!req.admin) return res.sendStatus(401)
    next()
  }, require('./sessions')(pool))

  return router
}