/* eslint-disable prettier/prettier */
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const compression = require('compression')
const rateLimit = require('express-rate-limit')
const dotenv = require('dotenv')
const { connectDB, disconnectDB } = require('./config/db')
const { config, validate } = require('./config')

dotenv.config()

const app = express()

app.use(helmet())
app.disable('x-powered-by')
app.use(compression())
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  })
)
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN
      ? process.env.CLIENT_ORIGIN.split(',')
      : '*',
    credentials: true,
  })
)
app.use(express.json({ limit: '1mb' }))
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'))
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1)
}

const authRoutes = require('./routes/auth')
const profileRoutes = require('./routes/profile')
const jobsRoutes = require('./routes/jobs')
const externalProvidersRoutes = require('./routes/externalJobs')
const { register, login } = require('./controllers/authController')
const { getProfile } = require('./controllers/profileController')
const { listJobs, getJobDetails } = require('./controllers/jobsController')
const { requireAuth } = require('./middleware/auth')

// Health
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', in_memory: process.env.USE_IN_MEMORY === 'true' })
})

// Preferred internal API paths
app.use('/api/auth', authRoutes)
app.use('/api/profile', profileRoutes)
app.use('/api/jobs', jobsRoutes)
app.use('/api/providers', externalProvidersRoutes)

// Compatibility routes to match current frontend URLs
app.post('/login', login)
app.post('/register', register)
app.get('/profile', requireAuth, getProfile)
app.get('/jobs', requireAuth, listJobs)
app.get('/jobs/:id', requireAuth, getJobDetails)

// Global error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || 500
  const message = status === 500 && process.env.NODE_ENV === 'production'
    ? 'Internal Server Error'
    : err.message || 'Error'
  if (process.env.NODE_ENV !== 'production') {
    console.error('Error handler:', err)
  }
  res.status(status).json({ error: message })
})

const MONGODB_URI =
  process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/job_app'
const explicitInMemory = process.env.USE_IN_MEMORY === 'true'
const explicitNoInMemory = process.env.USE_IN_MEMORY === 'false'

async function start() {
  try {
    if (process.env.NODE_ENV === 'production') {
      try {
        validate()
      } catch (e) {
        console.error('Configuration error', e)
        process.exit(1)
      }
    }

    if (explicitInMemory || (!MONGODB_URI && !explicitNoInMemory)) {
      process.env.USE_IN_MEMORY = 'true'
      console.log('Starting in IN-MEMORY mode (no database)')
    } else {
      try {
        await connectDB()
        console.log('Connected to MongoDB')
      } catch (dbErr) {
        console.error(
          'MongoDB connection failed, falling back to IN-MEMORY mode',
          dbErr
        )
        process.env.USE_IN_MEMORY = 'true'
      }
    }

    const basePort = Number(process.env.PORT || 5000)
    const maxAttempts = 5
    let server
    const tryListen = (port, attempt) => {
      server = app
        .listen(port, () => {
          console.log(`Server running on port ${port}`)
        })
        .on('error', err => {
          if (err && err.code === 'EADDRINUSE' && attempt < maxAttempts) {
            const nextPort = port + 1
            console.warn(`Port ${port} in use, trying ${nextPort}...`)
            tryListen(nextPort, attempt + 1)
          } else {
            console.error('Failed to bind server port', err)
            process.exit(1)
          }
        })
    }
    tryListen(basePort, 0)

    const shutdown = async code => {
      try {
        if (server && server.close) {
          await new Promise(res => server.close(res))
        }
        await disconnectDB()
      } finally {
        process.exit(code)
      }
    }

    process.on('SIGTERM', () => shutdown(0))
    process.on('SIGINT', () => shutdown(0))
    process.on('unhandledRejection', err => {
      console.error('Unhandled Rejection', err)
      shutdown(1)
    })
    process.on('uncaughtException', err => {
      console.error('Uncaught Exception', err)
      shutdown(1)
    })
  } catch (err) {
    console.error('Failed to start server', err)
    process.exit(1)
  }
}

// In serverless environments like Vercel, do not start an HTTP listener.
// Vercel sets process.env.VERCEL to '1'. Exporting the Express app is sufficient.
if (!process.env.VERCEL) {
  start()
}

module.exports = app
