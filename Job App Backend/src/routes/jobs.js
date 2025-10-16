const express = require('express')
const {listJobs, getJobDetails} = require('../controllers/jobsController')
const {requireAuth} = require('../middleware/auth')

const router = express.Router()

router.get('/', requireAuth, listJobs)
router.get('/:id', requireAuth, getJobDetails)

module.exports = router
