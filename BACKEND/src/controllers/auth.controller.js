const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { signAccessToken } = require('../utils/jwt');
const { createAuditLog } = require('../utils/audit');

// Seed-style endpoint (optional) to create first admin if none exists
async function bootstrapAdmin(req, res) {
  try {
    const existingAdmin = await User.findOne({ role: 'ADMIN' });
    if (existingAdmin) {
      return res.status(400).json({ message: 'Admin already exists' });
    }

    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email and password are required' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      passwordHash,
      role: 'ADMIN',
    });

    await createAuditLog({
      req,
      action: 'ADMIN_BOOTSTRAP',
      resourceType: 'User',
      resourceId: user._id,
      details: { email: user.email, role: user.role },
      userId: user._id,
      userName: user.name,
      userEmail: user.email,
    });

    return res.status(201).json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (err) {
    console.error('[auth/bootstrapAdmin]', err);
    return res.status(500).json({ message: 'Failed to create admin user' });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = signAccessToken({
      id: user._id,
      role: user.role,
      email: user.email,
    });

    await createAuditLog({
      req,
      action: 'LOGIN',
      resourceType: 'Auth',
      resourceId: user._id,
      details: { email: user.email },
      userId: user._id,
      userName: user.name,
      userEmail: user.email,
    });

    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error('[auth/login]', err);
    return res.status(500).json({ message: 'Failed to login' });
  }
}

async function me(req, res) {
  return res.json({ user: req.user });
}

module.exports = {
  bootstrapAdmin,
  login,
  me,
};


