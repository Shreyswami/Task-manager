const pool = require('../config/db')

const getProjects = async (req, res) => {
  try {
    const q = `select p.id, p.name, p.description, p.created_by, p.created_at, pm.role
      from projects p
      join project_members pm on pm.project_id = p.id
      where pm.user_id = $1 order by p.created_at desc`
    const { rows } = await pool.query(q, [req.user.id])
    res.json({ projects: rows })
  } catch (err) {
    console.log('getProjects err', err.message)
    res.status(500).json({ msg: 'something went wrong' })
  }
}

const createProject = async (req, res) => {
  const { name, description } = req.body
  if (!name) return res.status(400).json({ msg: 'need a name' })

  try {
    const p = await pool.query(
      'insert into projects(name,description,created_by,created_at) values($1,$2,$3,now()) returning id,name,description,created_by,created_at',
      [name, description || '', req.user.id]
    )
    const proj = p.rows[0]
    await pool.query(
      'insert into project_members(project_id,user_id,role) values($1,$2,$3)',
      [proj.id, req.user.id, 'admin']
    )
    res.json({ project: proj })
  } catch (err) {
    console.log('createProject err', err.message)
    res.status(500).json({ msg: 'something went wrong' })
  }
}

const addMember = async (req, res) => {
  const projId = req.params.id
  const { email, role } = req.body
  if (!email) return res.status(400).json({ msg: 'need email' })
  const finalRole = role === 'admin' ? 'admin' : 'member'

  try {
    const userRes = await pool.query('select id,name,email from users where email=$1', [email])
    const usr = userRes.rows[0]
    if (!usr) return res.status(404).json({ msg: 'user missing' })

    const exists = await pool.query(
      'select id from project_members where project_id=$1 and user_id=$2',
      [projId, usr.id]
    )
    if (exists.rows.length) return res.status(400).json({ msg: 'already a member' })

    await pool.query(
      'insert into project_members(project_id,user_id,role) values($1,$2,$3)',
      [projId, usr.id, finalRole]
    )
    res.json({ msg: 'member added', member: { id: usr.id, name: usr.name, email: usr.email, role: finalRole } })
  } catch (err) {
    console.log('addMember err', err.message)
    res.status(500).json({ msg: 'something went wrong' })
  }
}

const getProjectTasks = async (req, res) => {
  const projId = req.params.id
  try {
    const projRes = await pool.query('select id, name from projects where id=$1', [projId])
    if (!projRes.rows.length) return res.status(404).json({ msg: 'project not found' })
    const project = projRes.rows[0]

    const taskRes = await pool.query(
      `select t.id, t.title, t.description, t.status, t.due_date, t.assigned_to, u.name as assignee_name
       from tasks t
       left join users u on u.id = t.assigned_to
       where t.project_id = $1 order by t.due_date nulls last`,
      [projId]
    )
    const memRes = await pool.query(
      `select u.id, u.name, u.email, pm.role
       from project_members pm
       join users u on u.id = pm.user_id
       where pm.project_id = $1`,
      [projId]
    )
    res.json({ project, tasks: taskRes.rows, members: memRes.rows })
  } catch (err) {
    console.log('getProjectTasks err', err.message)
    res.status(500).json({ msg: 'something went wrong' })
  }
}

const dashboard = async (req, res) => {
  try {
    const overdueRes = await pool.query(
      `select count(*)::int as overdue
       from tasks t
       join project_members pm on pm.project_id = t.project_id
       where pm.user_id=$1 and t.due_date < now() and t.status != 'done'`,
      [req.user.id]
    )
    const projectsRes = await pool.query(
      `select p.id, p.name,
          count(t.*) filter (where t.status = 'done') as done_count,
          count(t.*) as total_count
       from projects p
       join project_members pm on pm.project_id = p.id
       left join tasks t on t.project_id = p.id
       where pm.user_id=$1
       group by p.id order by p.created_at desc`,
      [req.user.id]
    )
    res.json({ overdue: overdueRes.rows[0].overdue, projects: projectsRes.rows })
  } catch (err) {
    console.log('dashboard err', err.message)
    res.status(500).json({ msg: 'something went wrong' })
  }
}

module.exports = { getProjects, createProject, addMember, getProjectTasks, dashboard }
