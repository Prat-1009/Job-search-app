const User = require('../models/User')
const {store, ensureSeeded} = require('../inmemory/store')

const USE_IN_MEMORY = process.env.USE_IN_MEMORY === 'true'

async function getProfile(req, res) {
	try {
		if (USE_IN_MEMORY) {
			await ensureSeeded()
			const user = store.users.find(u => u._id === req.user.id)
			if (!user) return res.status(404).json({error_msg: 'User not found'})
			return res.json({
				profile_details: {
					name: user.fullName,
					profile_image_url: user.profileImageUrl,
					short_bio: user.shortBio,
				},
			})
		}

		const user = await User.findById(req.user.id)
		if (!user) {
			return res.status(404).json({error_msg: 'User not found'})
		}
		return res.json({
			profile_details: {
				name: user.fullName,
				profile_image_url: user.profileImageUrl,
				short_bio: user.shortBio,
			},
		})
	} catch (err) {
		return res.status(500).json({error_msg: 'Failed to fetch profile'})
	}
}

module.exports = {getProfile}
