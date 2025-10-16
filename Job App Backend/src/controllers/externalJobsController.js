/* eslint-disable prettier/prettier */
const {store, ensureSeeded} = require('../inmemory/store')

const PROVIDERS = ['linkedin', 'indeed', 'naukri']

function normalizeQuery(q) {
  return (q || '').trim()
}

function makeProviderJob(provider, baseJob, idx) {
  const baseId = baseJob.id || `b${idx}`
  const id = `${provider}-${baseId}-${idx}`
  return {
    id,
    title: baseJob.title,
    company: baseJob.companyLogoUrl ? 'Example Corp' : 'Unknown',
    location: baseJob.location,
    snippet: baseJob.jobDescription,
    source: provider,
    salary: baseJob.packagePerAnnum,
    rating: baseJob.rating,
    apply_url: `https://example.com/apply/${id}`,
  }
}

async function listProviderJobs(req, res) {
  try {
    const {provider} = req.params
    if (!PROVIDERS.includes(provider)) {
      return res.status(404).json({error_msg: 'Provider not found'})
    }
    await ensureSeeded()
    const search = normalizeQuery(req.query.q)
    const location = normalizeQuery(req.query.location)
    let jobs = store.jobs.map(j => ({...j}))
    if (search) {
      const re = new RegExp(search, 'i')
      jobs = jobs.filter(j => re.test(j.title) || re.test(j.jobDescription))
    }
    if (location) {
      const re2 = new RegExp(location, 'i')
      jobs = jobs.filter(j => re2.test(j.location))
    }
    const providerJobs = jobs
      .slice(0, 20)
      .map((j, i) => makeProviderJob(provider, j, i + 1))
    return res.json({provider, results: providerJobs})
  } catch (err) {
    return res.status(500).json({error_msg: 'Failed to fetch provider jobs'})
  }
}

async function getProviderJobDetails(req, res) {
  try {
    const {provider, id} = req.params
    if (!PROVIDERS.includes(provider)) {
      return res.status(404).json({error_msg: 'Provider not found'})
    }
    await ensureSeeded()
    const parts = id.split('-')
    const baseId = parts.length >= 3 ? parts[1] : null
    const job = store.jobs.find(j => j.id === baseId)
    if (!job) {
      return res.status(404).json({error_msg: 'Job not found'})
    }
    const detail = {
      id,
      title: job.title,
      company: 'Example Corp',
      location: job.location,
      description: job.jobDescription,
      skills: (job.skills || []).map(s => s.name),
      apply_url: `https://example.com/apply/${id}`,
      source: provider,
    }
    return res.json({provider, job: detail})
  } catch (err) {
    return res
      .status(500)
      .json({error_msg: 'Failed to fetch provider job details'})
  }
}

module.exports = {listProviderJobs, getProviderJobDetails}

// New helpers and endpoints: list providers and aggregate search across providers

function listProviders(_req, res) {
  return res.json({providers: PROVIDERS})
}

async function searchAcrossProviders(req, res) {
  try {
    const providersParam = (req.query.providers || '').trim()
    const q = normalizeQuery(req.query.q)
    const location = normalizeQuery(req.query.location)
    const selected = providersParam
      ? providersParam.split(',').map(p => p.trim()).filter(Boolean)
      : PROVIDERS
    const active = selected.filter(p => PROVIDERS.includes(p))
    if (!active.length) {
      return res.status(400).json({error_msg: 'No valid providers specified'})
    }
    await ensureSeeded()
    let jobs = store.jobs.map(j => ({...j}))
    if (q) {
      const re = new RegExp(q, 'i')
      jobs = jobs.filter(j => re.test(j.title) || re.test(j.jobDescription))
    }
    if (location) {
      const re2 = new RegExp(location, 'i')
      jobs = jobs.filter(j => re2.test(j.location))
    }
    const results = {}
    active.forEach(provider => {
      results[provider] = jobs.slice(0, 20).map((j, i) => makeProviderJob(provider, j, i + 1))
    })
    return res.json({providers: active, results})
  } catch (err) {
    return res.status(500).json({error_msg: 'Failed to search providers'})
  }
}

module.exports = {
  listProviderJobs,
  getProviderJobDetails,
  listProviders,
  searchAcrossProviders,
}
