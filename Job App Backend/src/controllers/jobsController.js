const Job = require('../models/Job')
const {store, ensureSeeded} = require('../inmemory/store')

const USE_IN_MEMORY = process.env.USE_IN_MEMORY === 'true'

function toApiJob(job) {
	return {
		company_logo_url: job.companyLogoUrl,
		employment_type: job.employmentType,
		id: job._id.toString(),
		job_description: job.jobDescription,
		location: job.location,
		package_per_annum: job.packagePerAnnum,
		rating: job.rating,
		title: job.title,
	}
}

function toApiJobDetails(job) {
	return {
		company_logo_url: job.companyLogoUrl,
		company_website_url: job.companyWebsiteUrl,
		employment_type: job.employmentType,
		id: job._id.toString(),
		job_description: job.jobDescription,
		life_at_company: {
			description: job.lifeAtCompany?.description,
			image_url: job.lifeAtCompany?.imageUrl,
		},
		location: job.location,
		rating: job.rating,
		title: job.title,
		package_per_annum: job.packagePerAnnum,
		skills: (job.skills || []).map(s => ({image_url: s.imageUrl, name: s.name})),
	}
}

async function listJobs(req, res) {
	try {
		const employmentTypes = (req.query.employment_type || '')
			.split(',')
			.filter(Boolean)
		const minimumPackage = parseInt(req.query.minimum_package || '0', 10)
		const search = (req.query.search || '').trim()

		if (USE_IN_MEMORY) {
			await ensureSeeded()
			let jobs = [...store.jobs]
			if (employmentTypes.length) jobs = jobs.filter(j => employmentTypes.includes(j.employmentType))
			if (!Number.isNaN(minimumPackage) && minimumPackage > 0) {
				jobs = jobs.filter(j => parseInt(j.packagePerAnnum, 10) >= minimumPackage)
			}
			if (search) {
				const re = new RegExp(search, 'i')
				jobs = jobs.filter(j => re.test(j.title) || re.test(j.jobDescription))
			}
			return res.json({jobs: jobs.map(toApiJob)})
		}

		const filter = {}
		if (employmentTypes.length) filter.employmentType = {$in: employmentTypes}
		if (!Number.isNaN(minimumPackage) && minimumPackage > 0) {
			filter.packagePerAnnum = {$gte: `${minimumPackage}`}
		}
		if (search) {
			filter.$or = [
				{title: new RegExp(search, 'i')},
				{jobDescription: new RegExp(search, 'i')},
			]
		}

		const jobs = await Job.find(filter).sort({createdAt: -1}).limit(50)
		return res.json({jobs: jobs.map(toApiJob)})
	} catch (err) {
		return res.status(500).json({error_msg: 'Failed to fetch jobs'})
	}
}

async function getJobDetails(req, res) {
	try {
		const {id} = req.params
		if (USE_IN_MEMORY) {
			await ensureSeeded()
			const job = store.jobs.find(j => j._id === id)
			if (!job) return res.status(404).json({error_msg: 'Job not found'})
			const similar = store.jobs.filter(j => j._id !== id && j.employmentType === job.employmentType && j.location === job.location).slice(0, 5)
			return res.json({
				job_details: toApiJobDetails(job),
				similar_jobs: similar.map(toApiJob),
			})
		}

		const job = await Job.findById(id)
		if (!job) return res.status(404).json({error_msg: 'Job not found'})

		const similar = await Job.find({
			_id: {$ne: job._id},
			employmentType: job.employmentType,
			location: job.location,
		})
			.limit(5)

		return res.json({
			job_details: toApiJobDetails(job),
			similar_jobs: similar.map(j => ({
				company_logo_url: j.companyLogoUrl,
				employment_type: j.employmentType,
				id: j._id.toString(),
				job_description: j.jobDescription,
				location: j.location,
				rating: j.rating,
				title: j.title,
			})),
		})
	} catch (err) {
		return res.status(500).json({error_msg: 'Failed to fetch job details'})
	}
}

module.exports = {listJobs, getJobDetails}
