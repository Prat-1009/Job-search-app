const jwt = require('jsonwebtoken')

function requireAuth(req, res, next) {
	const authHeader = req.headers.authorization || ''
	const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null
	if (!token) {
		return res.status(401).json({error_msg: 'Missing or invalid token'})
	}
	try {
		const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret_change_me')
		req.user = {id: decoded.id}
		return next()
	} catch (err) {
		return res.status(401).json({error_msg: 'Invalid token'})
	}
}

function signToken(payload) {
	const secret = process.env.JWT_SECRET || 'dev_secret_change_me'
	return jwt.sign(payload, secret, {expiresIn: '30d'})
}

module.exports = {requireAuth, signToken}
