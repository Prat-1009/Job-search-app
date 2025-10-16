const dotenv = require('dotenv')

dotenv.config()

const env = process.env.NODE_ENV || 'development'
const isProd = env === 'production'

const config = {
  env,
  isProd,
  port: Number(process.env.PORT || 5000),
  clientOrigin: process.env.CLIENT_ORIGIN
    ? process.env.CLIENT_ORIGIN.split(',')
    : '*',
  jwtSecret: process.env.JWT_SECRET,
  useInMemory: process.env.USE_IN_MEMORY === 'true',
  mongoUri:
    process.env.MONGODB_URI ||
    process.env.MONGO_URI ||
    'mongodb://127.0.0.1:27017/job_app',
}

function validate() {
  if (isProd) {
    if (!config.jwtSecret) throw new Error('JWT_SECRET is required in production')
    if (!config.mongoUri) throw new Error('MONGODB_URI/MONGO_URI is required in production')
    if (!process.env.CLIENT_ORIGIN) throw new Error('CLIENT_ORIGIN is required in production')
  }
}

module.exports = { config, validate }
