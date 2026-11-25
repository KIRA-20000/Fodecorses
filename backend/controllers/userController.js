import { getUserById, getMySubmissions } from '../services/userService.js';

export async function getUserProfile(req, res) {
  const user = await getUserById(req.params.id);
  res.json({ success: true, data: user });
}

export async function getMySubmissionHistory(req, res) {
  const submissions = await getMySubmissions(req.user._id);
  res.json({ success: true, data: submissions });
}
