const mongoose = require('mongoose')

const skillSchema = new mongoose.Schema(
	{
		name: String,
		imageUrl: String,
	},
	{_id: false}
)

const lifeAtCompanySchema = new mongoose.Schema(
	{
		description: String,
		imageUrl: String,
	},
	{_id: false}
)

const jobSchema = new mongoose.Schema(
	{
		title: {type: String, required: true},
		companyLogoUrl: String,
		companyWebsiteUrl: String,
		employmentType: {type: String, enum: ['FULLTIME', 'PARTTIME', 'FREELANCE', 'INTERNSHIP']},
		location: String,
		packagePerAnnum: String,
		rating: Number,
		jobDescription: String,
		lifeAtCompany: lifeAtCompanySchema,
		skills: [skillSchema],
	},
	{timestamps: true}
)

module.exports = mongoose.model('Job', jobSchema)
