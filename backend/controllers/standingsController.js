import { getGlobalStandings } from '../services/standingsService.js';

export async function getStandings(req, res) {
  const standings = await getGlobalStandings();
  res.json({ success: true, data: standings });
}
