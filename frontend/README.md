# Fodecorses Frontend

Frontend for the Fodecorses Online Judge. Built with HTML, CSS and vanilla JavaScript modules.

## Run the frontend

1. Start the Fodecorses backend on `http://localhost:5000`.
2. Open this folder in VS Code.
3. Run the `pages/home.html` page using VS Code Live Server.
4. The recommended Live Server URL is `http://127.0.0.1:5500/pages/home.html`.

The API base URL is configured in `scripts/api.js`:

```js
const API_BASE_URL = 'http://localhost:5000/api';
```

If you use a different backend URL or port, update that constant. The backend's `CORS_ORIGIN` must match the frontend origin, for example `http://127.0.0.1:5500`.

## Authentication

The frontend stores the JWT in `localStorage` under `fodecorses_token` and the public user information under `fodecorses_user`. The API helper attaches the token as a Bearer token to protected requests.

## Profile page

Open `pages/profile.html` to view the current user's profile. To view another public profile, use `pages/profile.html?id=USER_ID`.

The profile page expects `GET /api/users/:id` to return the user plus a `stats` object containing:

- `totalSubmissions`
- `acceptedSubmissions`
- `solvedProblems`
- `solvedByDifficulty` with `Easy`, `Medium`, and `Hard` counts

The backend update for this response shape is included in the companion backend package.

## Current integration scope

- Login and Signup call the backend API.
- Problemset loads problems from MongoDB through the API.
- Problem details load the problem and public sample test cases.
- C++ source files are read in the browser and submitted as `sourceCode`.
- My Submissions loads the current user's submission history.
- Add/Edit Problem uses the backend's JSON fields rather than uploading statement files.
- Profile displays public account details and solving statistics.

The Java Judge service is still a separate integration. The current backend placeholder keeps submissions in `PENDING` until the actual Judge HTTP contract is connected.
