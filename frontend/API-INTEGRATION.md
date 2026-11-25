# Frontend / Backend API Contract

Base URL: `http://localhost:5000/api`

| Feature | Method | Endpoint | Auth |
|---|---|---|---|
| Register | POST | `/auth/register` | No |
| Login by handle or email | POST | `/auth/login` | No |
| Current user | GET | `/auth/me` | Yes |
| Logout | POST | `/auth/logout` | Yes |
| List problems | GET | `/problems` | No |
| Problem details | GET | `/problems/:id` | No |
| Create problem | POST | `/problems` | Admin |
| Update problem | PUT | `/problems/:id` | Admin |
| Delete problem | DELETE | `/problems/:id` | Admin |
| List tags | GET | `/tags` | No |
| Public samples | GET | `/testcases/problem/:problemId/samples` | No |
| Submit C++ source | POST | `/submissions` | Yes |
| My submissions | GET | `/users/me/submissions` | Yes |
| Public profile and stats | GET | `/users/:id` | No |

Register request body: `{ "username": "handle", "email": "user@example.com", "password": "at-least-8-chars" }`.

Login request body from this frontend: `{ "username": "handle-or-email", "password": "..." }`.

Submission request body: `{ "problemId": "...", "sourceCode": "..." }`.
