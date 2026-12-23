# Speckly

**A feed for everything you save from the internet.**

Save YouTube videos, articles, X posts, LinkedIn posts and Instagram reels in one place, then scroll through them like a social feed instead of losing them in bookmarks.

Built by [Syed Anas Quadri](https://github.com/syedanasquadri) · [LinkedIn](https://www.linkedin.com/in/syed-anas-quadri-6025382ab)

---

![Speckly feed: search bar, filters, topic bubbles and the first post](docs/screenshots/feed.jpg)

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/grid.jpg" alt="Grid view of saved videos, articles and posts"><br><sub>Grid view</sub></td>
    <td width="50%"><img src="docs/screenshots/save-link.jpg" alt="Pasting a link opens a save panel with a preview, title and tags"><br><sub>Paste a link to save it, with tags</sub></td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/mobile.jpg" alt="Speckly on a phone: the feed, and a double-tap heart on a post" width="520"><br>
  <sub>On a phone: the feed, and double-tap to heart</sub>
</p>

<sub>Screenshots use sample data.</sub>

---

## Why I built it

I save things everywhere: Instagram reels, YouTube videos, LinkedIn posts, articles in browser tabs. They end up scattered across five apps, and I never go back to them. Pocket, the best-known "save it for later" app, shut down in July 2025.

Speckly puts everything in one place and makes going back to it feel like scrolling, not like searching a bookmark folder.

## Features

**Save**
- Paste any link into the search bar. Speckly detects what it is (video, article, X post, LinkedIn post or Instagram post) and fetches the title, description and image.
- Add tags while saving.
- Speckly warns you if you have already saved the same link.

**Browse**
- **Feed view:** one large post at a time, loading more as you scroll. Videos play inside the feed and stop when you scroll past them.
- **Grid view** for scanning lots of saves at once.
- **Topics:** a row of tag bubbles at the top of the feed. Tap one to see only those posts.
- **Shuffle** at the end of the feed, to rediscover things you forgot you saved.

**Organise**
- Search across titles, descriptions, sites, links and tags. Press `/` to jump to the search bar.
- Filter by kind: videos, articles, X, LinkedIn or Instagram.
- **Double-tap to heart** a post, and see your hearted posts under Favourites.
- Delete with a five-second undo.

**Share**
- Create a public link to your collection. Anyone with the link can view it but not change it, and you can turn it off at any time.

## Tech stack

| Part | Tools |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, TanStack Query, React Router, Motion |
| Backend | Node.js, Express 5, TypeScript, Mongoose |
| Database | MongoDB |
| Auth | JWT, passwords hashed with bcrypt |
| Link previews | open-graph-scraper, plus custom parsers for LinkedIn and Instagram |
| Content extraction | youtube-transcript, Mozilla Readability, jsdom |
| Embeddings | Google Gemini or OpenAI (optional) |
| Logging | Pino |
| Hosting | Vercel (frontend) |

## How it works

```mermaid
flowchart LR
    U[Browser] -->|React app| F[Frontend<br/>Vite + React]
    F -->|REST /api/v1<br/>JWT in header| B[Backend<br/>Express 5]
    B --> DB[(MongoDB)]
    B -->|link previews| W[Websites<br/>Open Graph, LinkedIn, Instagram]
    B -.->|ingestion pipeline<br/>not yet connected to the app| P[Transcripts and article text<br/>chunking, embeddings]
    P -.-> DB
```

### Saving a link
1. You paste a link. The frontend works out the kind of link from its address.
2. The frontend asks the backend for a preview (`GET /api/v1/preview`). The backend reads the page's Open Graph tags, or uses dedicated parsers for LinkedIn and Instagram, which hide their data differently.
3. You add a title and tags and press Save. The backend stores the item against your user ID.

### AI ingestion pipeline (in progress)
The backend already has the first half of a retrieval (RAG) system, under `secBrain/src/services/`:

- **Extractor:** fetches YouTube transcripts with timestamps, or the readable text of an article.
- **Chunker:** splits transcripts into passages of about 250 words with a small overlap, keeping the start and end time of each passage. Articles are split at paragraph and sentence boundaries.
- **Embeddings:** creates vectors with Gemini or OpenAI and stores them in a `ContentChunk` collection.

These run from the scripts in `secBrain/scripts/` but are **not yet triggered when you save a link**. Connecting them, and adding questions over your saves, is the next step on the roadmap.

## Design decisions

- **Link types are detected by comparing whole hostnames,** not by searching the URL for text. Searching for `x.com` would wrongly treat `dropbox.com` as an X post.
- **Hearts update the screen immediately** and roll back if the server rejects the change, so the app feels instant without showing wrong data.
- **Deletes wait five seconds before reaching the server,** which makes undo possible without restoring deleted data.
- **Video and post embeds load only when you tap them.** Loading every YouTube, LinkedIn and Instagram embed at once would make the feed slow.
- **Tags are stored as an indexed list of strings** on each item rather than in a separate collection, so filtering by tag is a single query.
- **A single tap on a video waits about 280 ms before playing,** so the app can tell a single tap apart from a double tap.
- **The server never fetches private addresses.** Link previews and article extraction check that every address, including each redirect, points to the public internet, so nobody can use Speckly to reach internal services.

## Getting started

### Requirements
- Node.js 20.19 or later
- A MongoDB database (local, or a free MongoDB Atlas cluster)

### 1. Clone and install
```bash
git clone https://github.com/syedanasquadri/MediaNest.git speckly
cd speckly
npm install
npm install --prefix secBrain
npm install --prefix brainly-main-frontend
```

### 2. Set up the backend
Copy the example settings file and fill it in:
```bash
cp secBrain/.env.example secBrain/.env
```

| Setting | Required | What it is |
|---|---|---|
| `PORT` | No | Port for the backend. Defaults to `3001`. |
| `MONGO_URL` | Yes | Your MongoDB connection string. |
| `JWT_PASSWORD` | Yes | A long random secret used to sign login tokens. The backend won't start without it. Generate one with `openssl rand -base64 32`. |
| `JWT_EXPIRES_IN` | No | How long a login lasts. Defaults to `7d`. |
| `CORS_ORIGINS` | In production | Comma-separated sites allowed to call the API from a browser, for example your Vercel address. `*` matches one part of a hostname. Defaults to local Vite dev servers only. |
| `LOG_LEVEL` | No | Pino log level. Defaults to `info`. |
| `GEMINI_API_KEY` | No | Used to create embeddings in the ingestion pipeline. |
| `OPENAI_API_KEY` | No | Used if no Gemini key is set. |

Never commit your `.env` file.

### 3. Point the frontend at the backend (optional)
The frontend uses `http://localhost:3001` by default. To use another address, create `brainly-main-frontend/.env`:
```bash
VITE_BACKEND_URL=https://your-backend.example.com
```

### 4. Run it
From the project root, this starts the backend and frontend together:
```bash
npm run dev
```
Then open the address Vite prints, usually `http://localhost:5173`.

### Run the tests
```bash
npm test --prefix secBrain
```
The backend tests use an in-memory fake of the database, so they don't need MongoDB. GitHub Actions runs them, plus the frontend type check, lint and build, on every pull request.

### Try the ingestion pipeline
With a `GEMINI_API_KEY` or `OPENAI_API_KEY` set, and at least one saved item:
```bash
cd secBrain
npx tsx scripts/test-extractor.ts
npx tsx scripts/test-chunking.ts
npx tsx scripts/test-embedding.ts
```

## API

All routes start with `/api/v1`. Routes marked 🔒 need the login token in the `Authorization` header.

| Method | Route | What it does |
|---|---|---|
| `POST` | `/signup` | Create an account |
| `POST` | `/signin` | Sign in and get a token |
| `GET` | `/me` 🔒 | Your username and number of saves |
| `GET` | `/content` 🔒 | Everything you've saved, newest first |
| `POST` | `/content` 🔒 | Save a link |
| `PATCH` | `/content/:id` 🔒 | Heart or unheart a saved item |
| `DELETE` | `/content` 🔒 | Delete a saved item and its chunks |
| `GET` | `/preview?url=` 🔒 | Fetch a link's title, description and image (public web addresses only) |
| `POST` | `/brain/share` 🔒 | Turn your public share link on or off |
| `GET` | `/brain/:shareLink` | View a shared collection |

`GET /health` (outside `/api/v1`) returns the server status.

## Project structure

```
.
├── brainly-main-frontend/     React app
│   └── src/
│       ├── api/               Axios client with the login token
│       ├── components/
│       │   └── dashboard/     Feed, cards, search bar, dialogs
│       ├── hooks/             TanStack Query hooks
│       ├── lib/               Link type detection and helpers
│       └── pages/             Dashboard, sign-in, sign-up, shared view
├── secBrain/                  Express API
│   ├── scripts/               Test scripts for the ingestion pipeline
│   └── src/
│       ├── middleware/        Login check
│       ├── models/            User, Content, ContentChunk, Link
│       ├── routes/            Auth, content, preview, share
│       └── services/          Scraper, extractor, chunker, embeddings
└── package.json               Runs both apps with one command
```

The folder names come from the project's earlier name and will be renamed to match Speckly.

## Roadmap

- [x] Social-style feed, topics, favourites and new design
- [ ] **Chrome extension:** save the page you're on with one click, or right-click any link
- [ ] **Ask your saves:** ask a question and get an answer from your saved videos and articles, with links that jump to the exact moment in a video
- [ ] **Evaluation set** to measure how often the right source is found
- [ ] Save from the Android share menu
- [ ] Redesign the landing, sign-in and shared pages
- [ ] Rename the app and folders from MediaNest to Speckly
