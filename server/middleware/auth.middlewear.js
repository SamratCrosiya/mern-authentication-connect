const jwt = require('jsonwebtoken');
const User = require('../models/user');

const authMiddleware = async (req, res, next) => {
    try {
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({ message: 'Unauthorized access' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = await User.findById(decoded.userId);

        next();
    } catch (error) {
        return res.status(401).json({
            message: 'Internal server error',
            error: error.message
        });
    }
};

module.exports = authMiddleware;