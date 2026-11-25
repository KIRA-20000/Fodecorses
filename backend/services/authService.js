import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

function makeToken(user) {
  return jwt.sign(
    { userId: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

export async function registerUser({ username, handle, email, password }) {
  const finalUsername = (username || handle || '').trim();

  if (!finalUsername || !email || !password) {
    const error = new Error('Handle, email and password are required.');
    error.statusCode = 400;
    throw error;
  }

  if (finalUsername.length < 3) {
    const error = new Error('Handle must be at least 3 characters.');
    error.statusCode = 400;
    throw error;
  }

  if (password.length < 8) {
    const error = new Error('Password must be at least 8 characters.');
    error.statusCode = 400;
    throw error;
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existingUser = await User.findOne({
    $or: [
      { email: normalizedEmail },
      { username: finalUsername }
    ]
  });

  if (existingUser) {
    const error = new Error('Email or handle is already registered.');
    error.statusCode = 409;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    username: finalUsername,
    email: normalizedEmail,
    password: hashedPassword
  });

  return { user, token: makeToken(user) };
}

export async function loginUser({ username, handle, email, identifier, password }) {
  const loginValue = (identifier || username || handle || email || '').trim();
  if (!loginValue || !password) {
    const error = new Error('Handle/email and password are required.');
    error.statusCode = 400;
    throw error;
  }

  const userQuery = loginValue.includes('@')
    ? { email: loginValue.toLowerCase() }
    : { username: loginValue };

  const user = await User.findOne(userQuery).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    const error = new Error('Invalid handle/email or password.');
    error.statusCode = 401;
    throw error;
  }

  return { user, token: makeToken(user) };
}
