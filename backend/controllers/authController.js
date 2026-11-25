import { registerUser, loginUser } from '../services/authService.js';

export async function register(req, res) {
  const result = await registerUser(req.body);
  res.status(201).json({ success: true, message: 'Account created.', data: result });
}

export async function login(req, res) {
  const result = await loginUser(req.body);
  res.json({ success: true, message: 'Login successful.', data: result });
}

export function getMe(req, res) {
  res.json({ success: true, data: req.user });
}

export function logout(req, res) {
  // JWT is stateless, so the frontend removes the saved token.
  res.json({ success: true, message: 'Logged out. Remove the token on the frontend.' });
}
