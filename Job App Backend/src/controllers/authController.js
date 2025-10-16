const bcrypt = require('bcryptjs')
const User = require('../models/User')
const {signToken} = require('../middleware/auth')
const {store, ensureSeeded} = require('../inmemory/store')

const USE_IN_MEMORY = process.env.USE_IN_MEMORY === 'true'

async function register(req, res) {
	try {
		const {username, email, password, full_name} = req.body
		if (!username || !email || !password || !full_name) {
			return res.status(400).json({error_msg: 'Missing required fields'})
		}

		if (USE_IN_MEMORY) {
			await ensureSeeded()
			const exists = store.users.find(
				u => u.username === username || u.email === email
			)
			if (exists) return res.status(400).json({error_msg: 'User already exists'})
			const passwordHash = await bcrypt.hash(password, 10)
			const user = {
				_id: `u${Date.now()}`,
				username,
				email,
				passwordHash,
				fullName: full_name,
				profileImageUrl: 'https://assets.ccbp.in/frontend/react-js/profile-img.png',
				shortBio: 'Software developer and tech enthusiast',
			}
			store.users.push(user)
			const token = signToken({id: user._id})
			return res.status(201).json({jwt_token: token})
		}

		const existing = await User.findOne({$or: [{username}, {email}]})
		if (existing) {
			return res.status(400).json({error_msg: 'User already exists'})
		}
		const passwordHash = await bcrypt.hash(password, 10)
		const user = await User.create({
			username,
			email,
			passwordHash,
			fullName: full_name,
			profileImageUrl: 'https://assets.ccbp.in/frontend/react-js/profile-img.png',
			shortBio: 'Software developer and tech enthusiast',
		})
		const token = signToken({id: user._id.toString()})
		return res.status(201).json({jwt_token: token})
	} catch (err) {
		return res.status(500).json({error_msg: 'Registration failed'})
	}
}

async function login(req, res) {
	try {
		const {username, password} = req.body
		if (!username || !password) {
			return res.status(400).json({error_msg: 'Username and password required'})
		}

		if (USE_IN_MEMORY) {
			await ensureSeeded()
			const user = store.users.find(u => u.username === username)
			if (!user) return res.status(401).json({error_msg: 'Invalid credentials'})
			const ok = await bcrypt.compare(password, user.passwordHash)
			if (!ok) return res.status(401).json({error_msg: 'Invalid credentials'})
			const token = signToken({id: user._id})
			return res.json({jwt_token: token})
		}

		const user = await User.findOne({username})
		if (!user) {
			return res.status(401).json({error_msg: 'Invalid credentials'})
		}
		const ok = await bcrypt.compare(password, user.passwordHash)
		if (!ok) {
			return res.status(401).json({error_msg: 'Invalid credentials'})
		}
		const token = signToken({id: user._id.toString()})
		return res.json({jwt_token: token})
	} catch (err) {
		return res.status(500).json({error_msg: 'Login failed'})
	}
}

module.exports = {register, login}
