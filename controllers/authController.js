const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const pool = require('../config/db')

const register = async (req, res) => {
  const { name, email, password } = req.body
  if (!name || !email || !password) return res.status(400).json({ msg: 'missing fields' })

  try {
    const exists = await pool.query('select id from users where email=$1', [email])
    if (exists.rows.length) return res.status(400).json({ msg: 'user already there' })

    const hash = await bcrypt.hash(password, 10)
    const result = await pool.query(
      'insert into users(name,email,password_hash,created_at) values($1,$2,$3,now()) returning id,name,email',
      [name, email, hash]
    )

    const usr = result.rows[0]
    const token = jwt.sign({ id: usr.id, email: usr.email }, process.env.JWT_SECRET, { expiresIn: '7d' })
    res.json({ token, user: usr })
  } catch (err) {
    console.log('register err', err.message)
    res.status(500).json({ msg: 'something went wrong' })
  }
}

const login = async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ msg: 'missing fields' })

  try {
    const result = await pool.query('select id,name,email,password_hash from users where email=$1', [email])
    const usr = result.rows[0]
    if (!usr) return res.status(400).json({ msg: 'no user found' })

    const ok = await bcrypt.compare(password, usr.password_hash)
    if (!ok) return res.status(400).json({ msg: 'bad password' })

    const token = jwt.sign({ id: usr.id, email: usr.email }, process.env.JWT_SECRET, { expiresIn: '7d' })
    res.json({ token, user: { id: usr.id, name: usr.name, email: usr.email } })
  } catch (err) {
    console.log('login err', err.message)
    res.status(500).json({ msg: 'something went wrong' })
  }
}

module.exports = { register, login }
