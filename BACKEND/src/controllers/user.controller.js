const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { createAuditLog } = require('../utils/audit');

async function listUsers(req, res) {
  try {
    const users = await User.find().select('-passwordHash').lean();
    res.json({ items: users, total: users.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

async function createUser(req, res) {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email, and password are required' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: role || 'STAFF',
      isActive: true,
    });

    const userResponse = user.toObject();
    delete userResponse.passwordHash;

    res.status(201).json(userResponse);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

async function updateUser(req, res) {
  try {
    const { name, email, role, isActive } = req.body;
    const userId = req.params.id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (email && email !== user.email) {
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return res.status(400).json({ message: 'Email already in use' });
      }
      user.email = email.toLowerCase();
    }

    if (name) user.name = name;
    if (role) user.role = role;
    if (typeof isActive === 'boolean') user.isActive = isActive;

    await user.save();

    const userResponse = user.toObject();
    delete userResponse.passwordHash;

    await createAuditLog({
      req,
      action: 'USER_UPDATE',
      resourceType: 'User',
      resourceId: user._id,
      details: { email: user.email, role: user.role, isActive: user.isActive },
    });

    res.json(userResponse);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

async function updateUserPassword(req, res) {
  try {
    const { password } = req.body;
    const userId = req.params.id;

    if (!password) {
      return res.status(400).json({ message: 'password is required' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.passwordHash = await bcrypt.hash(password, 10);
    await user.save();

    await createAuditLog({
      req,
      action: 'USER_PASSWORD_CHANGE',
      resourceType: 'User',
      resourceId: user._id,
      details: { targetEmail: user.email },
    });

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

async function deleteUser(req, res) {
  try {
    const userId = req.params.id;

    if (userId === req.user.id) {
      return res.status(400).json({ message: 'You cannot delete your own account' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await User.findByIdAndDelete(userId);

    await createAuditLog({
      req,
      action: 'USER_DELETE',
      resourceType: 'User',
      resourceId: user._id,
      details: { email: user.email, role: user.role },
    });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

async function updatePreferences(req, res) {
  try {
    const { theme, emailNotifications } = req.body;
    const userId = req.user.id; // User can only update their own preferences

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!user.preferences) {
      user.preferences = {};
    }

    if (theme !== undefined) {
      user.preferences.theme = theme;
    }
    if (emailNotifications !== undefined) {
      user.preferences.emailNotifications = emailNotifications;
    }

    await user.save();

    const userResponse = user.toObject();
    delete userResponse.passwordHash;

    res.json(userResponse);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

module.exports = {
  listUsers,
  createUser,
  updateUser,
  updateUserPassword,
  deleteUser,
  updatePreferences,
};

