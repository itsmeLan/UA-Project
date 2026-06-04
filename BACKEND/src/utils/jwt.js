const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');

function signAccessToken(payload, options = {}) {
  return jwt.sign(payload, jwtSecret, {
    expiresIn: '30m',
    ...options,
  });
}

function verifyToken(token) {
  return jwt.verify(token, jwtSecret);
}

module.exports = {
  signAccessToken,
  verifyToken,
};


