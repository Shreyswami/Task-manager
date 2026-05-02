const pool = require('../config/db')

const createTask = async (req, res) => {
  const projId = req.params.id
  const { title, description, assigned_to, due_date } = req.body
  if (!title) return res.status(400).json({ msg: 'need title' })

  try {
    const assignedRes = await pool.query('select id from users where id=$1', [assigned_to])
    if (assigned_to && !assignedRes.rows.length) return res.status(404).json({ msg: 'assigned user not found' })

    const taskRes = await pool.query(
      'insert into tasks(project_id,title,description,assigned_to,status,due_date,created_at) values($1,$2,$3,$4,$5,$6,now()) returning *',
      [projId, title, description || '', assigned_to || null, 'todo', due_date || null]
    )
    res.json({ task: taskRes.rows[0] })
  } catch (err) {
    console.log('createTask err', err.message)
    res.status(500).json({ msg: 'something went wrong' })
  }
}

const updateTask = async (req, res) => {
  const taskId = req.params.id
  const { status, title, description, due_date } = req.body
  if (!status && !title && !description && !due_date) {
    return res.status(400).json({ msg: 'nothing to update' })
  }

  const fields = []
  const values = []
  let idx = 1
  if (status) { fields.push(`status=$${idx++}`); values.push(status) }
  if (title) { fields.push(`title=$${idx++}`); values.push(title) }
  if (description) { fields.push(`description=$${idx++}`); values.push(description) }
  if (due_date) { fields.push(`due_date=$${idx++}`); values.push(due_date) }
  values.push(taskId)

  const q = `update tasks set ${fields.join(', ')} where id=$${idx} returning *`
  try {
    const result = await pool.query(q, values)
    if (!result.rows.length) return res.status(404).json({ msg: 'task not found' })
    res.json({ task: result.rows[0] })
  } catch (err) {
    console.log('updateTask err', err.message)
    res.status(500).json({ msg: 'something went wrong' })
  }
}

const deleteTask = async (req, res) => {
  try {
    await pool.query('delete from tasks where id=$1', [req.params.id])
    res.json({ msg: 'task deleted' })
  } catch (err) {
    console.log('deleteTask err', err.message)
    res.status(500).json({ msg: 'something went wrong' })
  }
}

module.exports = { createTask, updateTask, deleteTask }
