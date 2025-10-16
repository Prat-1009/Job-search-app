/* eslint-disable prettier/prettier */
const express = require('express')

const router = express.Router()
const {
  listProviderJobs,
  getProviderJobDetails,
  listProviders,
  searchAcrossProviders,
} = require('../controllers/externalJobsController')

// GET /api/providers -> list available providers
router.get('/', listProviders)

// GET /api/providers/search?q=dev&location=Bengaluru&providers=linkedin,indeed
router.get('/search', searchAcrossProviders)

// GET /api/providers/:provider/search?q=dev&location=Bengaluru
router.get('/:provider/search', listProviderJobs)

// GET /api/providers/:provider/jobs/:id
router.get('/:provider/jobs/:id', getProviderJobDetails)

module.exports = router
