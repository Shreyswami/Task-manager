const pool = require('../config/db')

const requireProjectAdmin = async (req, res, next) => {
  const projId = req.params.id
  if (!projId) return res.status(400).json({ msg: 'need project id' })

  try {
    const result = await pool.query('select role from project_members where project_id=$1 and user_id=$2', [projId, req.user.id])
    const row = result.rows[0]
    if (!row) return res.status(403).json({ msg: 'not a project member' })
    if (row.role !== 'admin') return res.status(403).json({ msg: 'need admin' })
    next()
  } catch (err) {
    console.log('requireProjectAdmin err', err.message)
    res.status(500).json({ msg: 'something went wrong' })
  }
}

const requireProjectMember = async (req, res, next) => {
  const projId = req.params.id
  try {
    const result = await pool.query('select role from project_members where project_id=$1 and user_id=$2', [projId, req.user.id])
    if (!result.rows[0]) return res.status(403).json({ msg: 'not a member' })
    next()
  } catch (err) {
    console.log('requireProjectMember err', err.message)
    res.status(500).json({ msg: 'something went wrong' })
  }
}

const requireTaskOwnerOrAdmin = async (req, res, next) => {
  try {
    const taskId = req.params.id
    const taskRes = await pool.query('select project_id, assigned_to from tasks where id=$1', [taskId])
    const task = taskRes.rows[0]
    if (!task) return res.status(404).json({ msg: 'task not found' })

    const memberRes = await pool.query('select role from project_members where project_id=$1 and user_id=$2', [task.project_id, req.user.id])
    const member = memberRes.rows[0]
    if (!member) return res.status(403).json({ msg: 'not a member' })
    if (member.role === 'admin' || task.assigned_to === req.user.id) {
      next()
    } else {
      res.status(403).json({ msg: 'not allowed' })
    }
  } catch (err) {
    console.log('requireTaskOwnerOrAdmin err', err.message)
    res.status(500).json({ msg: 'something went wrong' })
  }
}

const requireTaskAdmin = async (req, res, next) => {
  try {
    const taskId = req.params.id
    const taskRes = await pool.query('select project_id from tasks where id=$1', [taskId])
    const task = taskRes.rows[0]
    if (!task) return res.status(404).json({ msg: 'task not found' })

    const memberRes = await pool.query('select role from project_members where project_id=$1 and user_id=$2', [task.project_id, req.user.id])
    const member = memberRes.rows[0]
    if (!member || member.role !== 'admin') return res.status(403).json({ msg: 'need admin' })
    next()
  } catch (err) {
    console.log('requireTaskAdmin err', err.message)
    res.status(500).json({ msg: 'something went wrong' })
  }
}

module.exports = { requireProjectAdmin, requireProjectMember, requireTaskOwnerOrAdmin, requireTaskAdmin }
