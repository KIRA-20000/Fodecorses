# Fodecorses Frontend + Backend Update

This package contains the updated static frontend and the matching simple Node.js/Express/MongoDB backend.

## Folders
- `frontend/`: pages, styles, and vanilla JavaScript API integration.
- `backend/`: Express API, MongoDB models, and matching profile/login updates.

## Run backend
1. Open a terminal in `backend/`.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set `MONGO_URI`, `JWT_SECRET`, and `CORS_ORIGIN`.
4. Run `npm run dev`.

## Run frontend
Serve `frontend/` using VS Code Live Server. Recommended origin: `http://127.0.0.1:5500`.
Open `pages/home.html`.

The frontend API base URL is in `frontend/scripts/api.js` and defaults to `http://localhost:5000/api`.

The Java Judge service is still separate. The backend placeholder records a submission as PENDING until the actual Java Judge endpoint contract is connected.


## Java Judge integration

See [JUDGE-INTEGRATION.md](./JUDGE-INTEGRATION.md) for the problem-key workflow, multipart API contract, verdict mapping, VM configuration, and security limitations.
