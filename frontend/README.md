# Futoryx — The Future of Career Growth

## Run
Requires Node.js 20.19+ or 22.12+.

    npm install
    npm run dev

Open the URL Vite prints (usually http://localhost:5173).

## Backend
Start the FastAPI server in `../backend` (see its README). The default URL is `http://localhost:8000`;
to change it, copy `.env.example` to `.env` and set `VITE_API_BASE_URL`.

## Notes
- Data is kept in this browser's localStorage; AI features also save a copy on the backend.
- The starter roadmap, sample quizzes and local skill estimate work without AI and are labelled as such.
- On static hosting, route all paths to `index.html`.
