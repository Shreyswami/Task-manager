const jwt = require('jsonwebtoken')
const pool = require('../config/db')

module.exports = async (req, res, next) => {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) return res.status(401).json({ msg: 'no token' })

  const token = header.split(' ')[1]
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const result = await pool.query('select id,name,email from users where id=$1', [decoded.id])
    if (!result.rows.length) return res.status(401).json({ msg: 'user not found' })

    req.user = result.rows[0]
    next()
  } catch (err) {
    console.log('auth error', err.message)
    res.status(401).json({ msg: 'invalid token' })
  }
}
