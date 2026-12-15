const express = require('express')

module.exports = function sessions(pool) {
  const router = express.Router()

  router.get('/', async (req, res) => {
    const [sessions] = await pool.execute(
      'SELECT id FROM Seance WHERE prof = ? ORDER BY id DESC', [req.admin.id]
    )
    const [teams] = await pool.query('SELECT id, name, logo FROM Tribu ORDER BY id')
    res.json({ sessions, teams })
  })

  router.post('/', async (req, res) => {
    const db = await pool.getConnection()
    try {
      await db.beginTransaction()
      const [session] = await db.execute('INSERT INTO Seance (prof) VALUES (?)', [req.admin.id])
      await db.execute('INSERT INTO SeanceTribu (seance, tribu) SELECT ?, id FROM Tribu', [session.insertId])
      await db.commit()
      res.status(201).json({ id: session.insertId })
    } catch (error) {
      await db.rollback()
      throw error
    } finally {
      db.release()
    }
  })

  router.param('session', async (req, res, next, id) => {
    if (!/^[1-9][0-9]{0,9}$/.test(id)) return res.sendStatus(400)
    const [rows] = await pool.execute('SELECT id FROM Seance WHERE id = ? AND prof = ?', [id, req.admin.id])
    if (!rows.length) return res.sendStatus(404)
    next()
  })

  router.get('/:session', async (req, res) => {
    const [rows] = await pool.execute(
      'SELECT tribu AS id, score FROM SeanceTribu WHERE seance = ? ORDER BY score DESC, tribu',
      [req.params.session]
    )
    res.json(rows)
  })

  router.param('team', (req, res, next, id) => {
    if (!/^[1-9][0-9]{0,9}$/.test(id)) return res.sendStatus(400)
    next()
  })

  router.route('/:session/teams/:team')
    .put(async (req, res) => {
      await pool.execute(
        'INSERT INTO SeanceTribu (seance, tribu) SELECT ?, id FROM Tribu WHERE id = ? ON DUPLICATE KEY UPDATE score = SeanceTribu.score',
        [req.params.session, req.params.team]
      )
      res.sendStatus(204)
    })
    .delete(async (req, res) => {
      await pool.execute('DELETE FROM SeanceTribu WHERE seance = ? AND tribu = ?',
        [req.params.session, req.params.team])
      res.sendStatus(204)
    })
    .patch(async (req, res) => {
      const delta = req.body?.delta
      if (delta !== 1 && delta !== -1) return res.sendStatus(400)
      const [result] = await pool.execute(
        'UPDATE SeanceTribu SET score = score + ? WHERE seance = ? AND tribu = ?',
        [delta, req.params.session, req.params.team]
      )
      res.sendStatus(result.affectedRows ? 204 : 404)
    })

  return router
}