const express = require('express')
const cors = require('cors')
require('dotenv').config()

const authRoutes = require('./routes/auth')
const projectRoutes = require('./routes/projects')
const taskRoutes = require('./routes/tasks')
const projectController = require('./controllers/projectController')

const app = express()
app.use(cors())
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/projects', projectRoutes)
app.use('/api/tasks', taskRoutes)
app.get('/api/dashboard', require('./middlewares/auth'), projectController.dashboard)

app.get('/', (req, res) => {
  res.json({ message: 'Server chal raha hai!' })
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`Server port ${PORT} pe chal raha hai`)
})