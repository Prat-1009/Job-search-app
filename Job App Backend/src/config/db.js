const mongoose = require('mongoose')

function getMongoUri() {
  return (
    process.env.MONGODB_URI ||
    process.env.MONGO_URI ||
    'mongodb://127.0.0.1:27017/job_app'
  )
}

async function connectDB() {
  const uri = getMongoUri()
  mongoose.set('strictQuery', true)
  await mongoose.connect(uri)
}

async function disconnectDB() {
  try {
    await mongoose.disconnect()
  } catch (_) {}
}

module.exports = { connectDB, disconnectDB, getMongoUri }
