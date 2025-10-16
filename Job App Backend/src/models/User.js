const mongoose = require('mongoose')

const userSchema = new mongoose.Schema(
	{
		username: {type: String, required: true, unique: true, index: true},
		email: {type: String, required: true, unique: true},
		passwordHash: {type: String, required: true},
		fullName: {type: String, required: true},
		profileImageUrl: {type: String},
		shortBio: {type: String},
	},
	{timestamps: true}
)

module.exports = mongoose.model('User', userSchema)
