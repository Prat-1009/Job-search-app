const bcrypt = require('bcryptjs')
const dotenv = require('dotenv')
const User = require('../models/User')
const Job = require('../models/Job')
const { connectDB, disconnectDB } = require('../config/db')

dotenv.config()

async function seed() {
	await connectDB()
	console.log('Connected to MongoDB for seeding')

	const existingUser = await User.findOne({username: 'demo'})
	if (!existingUser) {
		const passwordHash = await bcrypt.hash('demo123', 10)
		await User.create({
			username: 'demo',
			email: 'demo@example.com',
			passwordHash,
			fullName: 'Demo User',
			profileImageUrl: 'https://assets.ccbp.in/frontend/react-js/profile-img.png',
			shortBio: 'Software developer and tech enthusiast',
		})
		console.log('Created demo user: demo/demo123')
	}

	const count = await Job.countDocuments()
	if (count === 0) {
		const base = {
			companyLogoUrl: 'https://assets.ccbp.in/frontend/react-js/jobby-app-facebook-img.png',
			companyWebsiteUrl: 'https://example.com',
			packagePerAnnum: '12 LPA',
			rating: 4.2,
			lifeAtCompany: {description: 'Great place to work', imageUrl: 'https://assets.ccbp.in/frontend/react-js/jobby-app-life-at-company-img.png'},
			skills: [
				{name: 'React', imageUrl: 'https://assets.ccbp.in/frontend/react-js/jobby-app-react-img.png'},
				{name: 'Node', imageUrl: 'https://assets.ccbp.in/frontend/react-js/jobby-app-node-img.png'},
			],
		}
		await Job.insertMany([
			{...base, title: 'Frontend Developer', employmentType: 'FULLTIME', location: 'Bengaluru', jobDescription: 'Build UIs'},
			{...base, title: 'Backend Developer', employmentType: 'FULLTIME', location: 'Hyderabad', jobDescription: 'Build APIs'},
			{...base, title: 'Intern - Web', employmentType: 'INTERNSHIP', location: 'Remote', jobDescription: 'Assist team'},
		])
		console.log('Inserted sample jobs')
	} else {
		console.log('Jobs already present, skipping job seed')
	}

	await disconnectDB()
	console.log('Seeding complete')
}

seed().catch(err => {
	console.error(err)
	process.exit(1)
})
