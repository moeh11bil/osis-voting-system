const jwt = require('jsonwebtoken');

const generateToken = (adminId) => {
    return jwt.sign({ id: adminId }, process.env.JWT_SECRET || 'fallback_secret_key', {
        expiresIn: '24h'
    });
};

const verifyToken = (token) => {
    try {
        return jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_key');
    } catch (error) {
        return null;
    }
};

module.exports = {
    generateToken,
    verifyToken
};