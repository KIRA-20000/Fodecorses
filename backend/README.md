# Fodecorses Backend (Simple Version)

A simple backend for the Fodecorses Online Judge project using Node.js, Express and MongoDB.
The C++ Judge Server is a separate Java service and will be connected later.

## 1. Requirements

- Node.js 20 or newer
- MongoDB local server or MongoDB Atlas

XAMPP, PHP and MySQL are not needed for this backend.

## 2. Install

Open a terminal in this folder:

```bash
npm install
```

Create your local environment file:

```cmd
copy .env.example .env
```

Edit `.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/fodecorses
JWT_SECRET=use_a_long_random_secret_here
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://127.0.0.1:5500
```

## 3. Run

```bash
npm run dev
```

Test the API:

```text
http://localhost:5000/api/health
http://localhost:5000/api/health/database
```

## 4. Simple Folder Structure

```text
backend/
├── config/        # MongoDB connection
├── models/        # MongoDB collections
├── controllers/   # Receive requests and send responses
├── services/      # Main application logic
├── routes/        # API URLs
├── middleware/    # Login, admin permissions and error handling
├── app.js         # Express setup and route connection
├── server.js      # Connect database and start server
├── .env
└── package.json
```

## 5. Main API Routes

| Method | URL | Purpose | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Create account | Public |
| POST | `/api/auth/login` | Login | Public |
| GET | `/api/auth/me` | Current account | Logged in |
| POST | `/api/auth/logout` | Logout response (remove token on frontend) | Logged in |
| GET | `/api/users/:id` | Public user profile | Public |
| GET | `/api/users/me/submissions` | My submission history | Logged in |
| GET | `/api/problems` | List problems | Public |
| GET | `/api/problems/:id` | Problem details | Public |
| POST | `/api/problems` | Create problem | Admin |
| PUT | `/api/problems/:id` | Update problem | Admin |
| DELETE | `/api/problems/:id` | Delete problem | Admin |
| GET | `/api/tags` | List tags | Public |
| POST | `/api/tags` | Create tag | Admin |
| PUT | `/api/tags/:id` | Update tag | Admin |
| DELETE | `/api/tags/:id` | Delete tag | Admin |
| GET | `/api/testcases/problem/:problemId/samples` | Sample test cases only | Public |
| GET | `/api/testcases/problem/:problemId` | All test cases | Admin |
| POST | `/api/testcases/problem/:problemId` | Add test case | Admin |
| PUT | `/api/testcases/:id` | Update test case | Admin |
| DELETE | `/api/testcases/:id` | Delete test case | Admin |
| POST | `/api/submissions` | Submit C++ code | Logged in |
| GET | `/api/submissions/:id` | Submission details | Owner or Admin |

For protected routes, send:

```http
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json
```

## 6. Make the First Admin

First, register a normal account. Then open MongoDB Compass or mongosh, select the `fodecorses` database and `users` collection, and change that account's `role` from `user` to `admin`.

Example in mongosh (replace the email):

```javascript
db.users.updateOne(
  { email: "your-email@example.com" },
  { $set: { role: "admin" } }
)
```

Normal registration always creates a `user`. The frontend cannot choose the admin role.

## 7. Important Notes

- The project supports C++ submissions only for now.
- A submission is saved with `PENDING` verdict.
- `services/judgeService.js` is a simple placeholder. The Java Judge Server has not been connected because its actual API contract must be agreed first.
- Never run submitted C++ code directly inside the Node.js server. The Java Judge must use a secure sandbox with execution and memory limits.
- Do not share or upload your `.env` file. It contains secrets.

## Frontend profile and login compatibility

- `POST /api/auth/login` accepts `username` (handle) or `email` as the login identifier. The frontend sends `{ username, password }`.
- `GET /api/users/:id` returns public user details plus solving statistics in `data.stats`:
  - `totalSubmissions`
  - `acceptedSubmissions`
  - `solvedProblems` (unique problems with at least one Accepted submission)
  - `solvedByDifficulty` (`Easy`, `Medium`, `Hard`)

The frontend profile page uses these fields. `GET /api/users/me/submissions` remains available for the logged-in user's recent activity.


## Global Standings

- `GET /api/standings` returns the leaderboard for all registered users.
- `Attempts` counts all submissions.
- `Correct` counts unique problems with at least one `ACCEPTED` submission.
- `Wrong` counts submissions with `WRONG_ANSWER`, `TIME_LIMIT_EXCEEDED`, `MEMORY_LIMIT_EXCEEDED`, `COMPILATION_ERROR`, or `RUNTIME_ERROR`. `PENDING` and `RUNNING` are not counted as wrong.
- `Score` is currently `100 × Correct`; update this formula if the project adopts difficulty-based scoring.
