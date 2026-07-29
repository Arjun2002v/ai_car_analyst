# AI Car Analyst

Upload a photo of a car problem and get an instant, structured diagnosis — powered by a **self-hosted vision-language model**, not a third-party AI API.

> Snap a photo → local AI (Ollama + gemma3) reads it → get an observation, likely cause, recommended fix, and urgency rating, all in a few seconds.

<!--
  Add a screenshot or short GIF of the upload → analysis → diagnosis flow here, e.g.:
  ![App demo](docs/demo.gif)
-->

## Why this project

Most "AI image analysis" demos just call OpenAI/Claude's vision API and format the JSON. This one runs the vision model **locally via [Ollama](https://ollama.com)**, which means dealing with real constraints an API-based demo doesn't have to: slower, streaming-unfriendly inference, inconsistent free-text output that has to be parsed defensively on the client, and a request pipeline that has to stay responsive while a multi-second local inference call blocks the server. The project is built around making that pipeline visible and resilient rather than hiding it behind a spinner.

## Features

- **Drag-and-drop image upload** with client-side validation (type, 8MB size limit) and a live preview
- **Real upload progress** via `axios` `onUploadProgress`, followed by an animated "AI is analyzing" state with rotating status messages while the model runs
- **Visual pipeline stepper** (Upload → AI Vision Analysis → Diagnosis) so the process is legible at every stage, not just the end result
- **Lenient response parsing** — the AI returns free text, so the client parses it into labeled sections (What the AI Sees / Likely Cause / Recommended Fix / Urgency) and gracefully falls back to raw text if the model's formatting drifts
- **Color-coded urgency badges** (low / medium / high) extracted from the model's response
- **Live backend health indicator** in the header, polled every 15s
- **Robust error states** — network failures, Ollama being offline, oversized files, and non-image uploads all surface clear, actionable messages instead of a broken UI

## How it works

```mermaid
sequenceDiagram
    participant User
    participant React (Vite)
    participant Express API
    participant Ollama (gemma3)

    User->>React (Vite): Drag & drop / select photo
    React (Vite)->>Express API: POST /api/cars/upload (multipart, tracked progress)
    Express API->>Express API: Save file to disk (multer), read as base64
    Express API->>Ollama (gemma3): POST /api/generate { image, prompt }
    Ollama (gemma3)-->>Express API: Free-text diagnosis
    Express API-->>React (Vite): { diagnosis, file: { url } }
    React (Vite)->>React (Vite): Parse into sections + urgency badge
    React (Vite)-->>User: Structured diagnosis card
```

## Tech stack

| Layer     | Tech                                              |
| --------- | -------------------------------------------------- |
| Frontend  | React 19, Vite, Axios                              |
| Backend   | Node.js, Express, Multer (file uploads), CORS      |
| AI        | [Ollama](https://ollama.com) running the `gemma3` vision-language model, entirely local |

## Project structure

```
ai_car_analyst/
├── my-ai_car/
│   ├── client/                 # React + Vite frontend
│   │   └── src/
│   │       ├── api/            # Axios client for the backend
│   │       ├── components/     # UploadZone, ProcessSteps, DiagnosisResult, ...
│   │       ├── utils/          # Lenient AI-response parser
│   │       └── App.jsx         # Upload → analyze → result state machine
│   └── server/                 # Express backend
│       ├── src/
│       │   ├── config/multer.js    # Upload storage, file-type/size limits
│       │   ├── routes/carRoutes.js # /api/cars/upload → Ollama call
│       │   └── server.js           # App wiring, CORS, health check, error handling
│       └── uploads/car-images/     # Saved uploads (gitignored)
└── package.json                 # Root scripts to run client + server together
```

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org) 18+
- [Ollama](https://ollama.com) installed and running locally
- The `gemma3` model pulled:
  ```bash
  ollama pull gemma3
  ```

### Setup

```bash
# 1. Clone the repo
git clone https://github.com/Arjun2002v/ai_car_analyst.git
cd ai_car_analyst

# 2. Install dependencies for both client and server
npm run install:all

# 3. Configure the server (optional — sensible defaults are provided)
cp my-ai_car/server/.env.example my-ai_car/server/.env

# 4. Make sure Ollama is running with gemma3 available
ollama run gemma3

# 5. Start both the client and server together
npm run dev
```

- Client: http://localhost:5173
- Server: http://localhost:5000

### Available scripts (root)

| Command                | Description                                  |
| ----------------------- | --------------------------------------------- |
| `npm run install:all`   | Installs dependencies for both client and server |
| `npm run dev`           | Runs client (Vite) and server (Express) concurrently |
| `npm run dev:client`    | Runs only the frontend dev server             |
| `npm run dev:server`    | Runs only the backend API                     |
| `npm run build:client`  | Builds the frontend for production            |

## API

### `POST /api/cars/upload`

Accepts a single image as `multipart/form-data` under the field name `image`.

**Success — `200`**
```json
{
  "success": true,
  "diagnosis": "1. What you see: ... 2. Likely cause: ... 3. Recommended fix: ... 4. Urgency level: MEDIUM",
  "file": { "name": "1780855552160.jpg", "url": "http://localhost:5000/uploads/car-images/1780855552160.jpg" }
}
```

**Failure — `400` / `502`**
```json
{ "success": false, "error": "Failed to analyze image. Is Ollama running locally on port 11434?" }
```

### `GET /api/health`

Returns `{ "status": "ok" }` — used by the client to show a live backend-connection indicator.

## Configuration

Server environment variables (see `my-ai_car/server/.env.example`):

| Variable         | Default                                  | Description                          |
| ----------------- | ----------------------------------------- | ------------------------------------- |
| `PORT`            | `5000`                                    | Port the API listens on               |
| `PUBLIC_URL`       | `http://localhost:5000`                   | Base URL used to build image links    |
| `CLIENT_ORIGIN`    | `http://localhost:5173`                   | Allowed CORS origin (any `localhost`/`127.0.0.1` origin is also allowed, since Vite auto-picks the next free port if 5173 is taken) |
| `OLLAMA_URL`       | `http://127.0.0.1:11434/api/generate`     | Ollama endpoint                       |
| `OLLAMA_MODEL`     | `gemma3`                                  | Vision model to use                   |

Client environment variable (optional, in `my-ai_car/client/.env`):

| Variable        | Default                 | Description                  |
| ---------------- | ------------------------ | ----------------------------- |
| `VITE_API_URL`   | `http://localhost:5000` | Base URL of the backend API   |

## Troubleshooting

- **`"Failed to analyze image. Is Ollama running locally on port 11434?"` even though Ollama is running.**
  Node's `fetch` resolves the hostname `localhost` to the IPv6 loopback (`::1`) first. Ollama listens on IPv4
  (`127.0.0.1`) only by default, so the connection is refused instantly. This is why the server talks to Ollama
  via `127.0.0.1` instead of `localhost` (see `OLLAMA_URL` above) — if you override it, use an IP, not `localhost`.
- **Header shows "Backend offline" / uploads fail silently even though the server is running.**
  Usually a CORS mismatch: the client's Vite dev server auto-increments its port (5173 → 5174 → 5175 → ...)
  whenever an earlier port is already taken by another local project. The server accepts any `localhost`/`127.0.0.1`
  origin for exactly this reason — if you still hit this, check the browser console for a CORS error and confirm
  `CLIENT_ORIGIN` (or the port your client actually started on) lines up.
- **`ollama pull gemma3` is required before the first run** — the app fails every request until the vision model is
  actually pulled, not just Ollama running.
- **`npm run dev` fails with `'concurrently' is not recognized`.** Run `npm run install:all` from the repo root — it
  installs the root workspace's own dependencies (`concurrently`) in addition to the client and server.

## Roadmap

- [ ] Streaming responses from Ollama for progressive diagnosis rendering
- [ ] Analysis history persisted per session
- [ ] Dockerized setup for one-command local run (client, server, Ollama)
- [ ] Automated tests for the upload route and the response parser

## License

MIT — see [LICENSE](LICENSE).
