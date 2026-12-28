# Tea App AI Assistant — Frontend

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)
![CI](https://github.com/Sohail-AI-Architect/my-tea-app-frontend/actions/workflows/ci.yml/badge.svg)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?logo=vercel&logoColor=white)](https://my-tea-app-psi.vercel.app)

A clean, responsive AI chat frontend for the Tea App AI Assistant, built with Next.js 16.5.3 (App Router), React 19, TypeScript, and Tailwind CSS. It connects to an AI backend through a single configurable URL (`NEXT_PUBLIC_API_URL`) and renders replies in a modern chat interface.

**Live demo:** https://my-tea-app-psi.vercel.app

## Try the demo

Ask how brewing time changes for green and black tea. Follow the request contract to see what the frontend expects when the service is unavailable.

[Open the demo](https://my-tea-app-psi.vercel.app) · [Inspect CI runs](https://github.com/Sohail-AI-Architect/my-tea-app-frontend/actions)

## The Problem

Shipping an AI assistant for a tea business needs a fast, dependable chat surface — without hard-coding backend URLs or exposing server credentials in the browser.

## The Solution

- **Chat UI (`/`)** — a single-page assistant with a greeting, user/bot bubbles, emoji avatars, typing indicator, Enter-to-send input, and a clear fallback message when the backend is unreachable.
- **Configurable backend** — the client resolves `process.env.NEXT_PUBLIC_API_URL` and falls back to `http://127.0.0.1:8000` for local development.
- **Simple contract** — the UI sends `POST {backendUrl}/chat` with `{ "message": "<user text>" }` and renders `data.reply` as the assistant's response.
- **No secrets in the browser** — only the public backend URL is exposed via `NEXT_PUBLIC_API_URL`; the AI backend lives outside this repository and owns all credentials.

## Outcome

A deployable, responsive chat frontend that can point at any compatible AI backend (local, staging, or production) with one environment variable — ready to demo on Vercel and pair with a separate FastAPI/AI service.

## Architecture

```mermaid
flowchart LR
    subgraph Browser["Browser (client component)"]
        UI["Chat UI<br/>src/app/page.tsx<br/>messages · input · loading · error fallback"]
    end

    ENV["NEXT_PUBLIC_API_URL<br/>fallback: http://127.0.0.1:8000"]

    subgraph Backend["AI Backend (separate repo / service)"]
        API["POST /chat<br/>request: { message }<br/>response: { reply }"]
        AI["AI model / business logic"]
    end

    UI -->|reads| ENV
    UI -->|"POST ${NEXT_PUBLIC_API_URL}/chat"| API
    API --> AI
    AI --> API
    API -->|"{ reply }"| UI
```

> **Note:** the backend service is not included in this repository. This repo is the frontend only; run a compatible backend that exposes `POST /chat` and returns `{ "reply": "..." }`.

## Request / Response Contract

**Request**

```http
POST {NEXT_PUBLIC_API_URL}/chat
Content-Type: application/json

{ "message": "What teas do you recommend?" }
```

**Response**

```json
{ "reply": "Here are a few teas you might enjoy..." }
```

**Error fallback:** if the request fails (backend down, network error, or invalid response), the chat appends this assistant bubble:

> `Oops! Something went wrong. Please check if the backend is running.`

## Screenshots

### Desktop

![Tea App AI Assistant desktop](./docs/screenshots/chat-desktop.png)

### Mobile

<p align="center">
  <img src="./docs/screenshots/chat-mobile.png" alt="Tea App AI Assistant mobile" width="320" />
</p>

## Tech Stack

- **Next.js 16.5.3** (App Router) — React framework with static prerendering
- **React 19** — client-side chat state
- **TypeScript** (strict) — type safety throughout
- **Tailwind CSS** — responsive utility-first styling
- **Inter** via `next/font/google` — optimized typography

<details>
<summary>Blank configuration checklist</summary>

Copy only the settings you need into local environment files. Keep credentials outside Git.

| Template | Variable | Local value |
| --- | --- | --- |
| [.env.example](.env.example) | `NEXT_PUBLIC_API_URL` | |

</details>

## Setup

### Prerequisites

- Node.js 20.9+
- A compatible AI backend exposing `POST /chat` (optional for UI-only local preview; without it the chat shows the fallback message)

### 1. Install dependencies

```bash
npm ci
```

### 2. Configure environment (optional)

Copy `.env.example` to `.env.local` and point it at your backend:

```bash
# .env.local
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

- `NEXT_PUBLIC_API_URL` is a **public client-side variable** (embedded in the browser bundle) — never put secrets or private keys in any `NEXT_PUBLIC_*` variable.
- If unset, the app falls back to `http://127.0.0.1:8000`.
- `.env*` files are git-ignored; only `.env.example` (with a placeholder) is tracked.

### 3. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Production build:

```bash
npm run build
npm run start
```

## Project Structure

```text
src/
└── app/
    ├── favicon.ico
    ├── globals.css      # Tailwind base directives
    ├── layout.tsx       # Root layout, Inter font, metadata
    └── page.tsx         # Chat UI, NEXT_PUBLIC_API_URL resolution, /chat fetch, error fallback
public/
├── next.svg
└── vercel.svg
docs/screenshots/        # README screenshots
.env.example             # Public backend URL placeholder
```

## Behavior Details

- Initial assistant greeting is shown on load.
- Empty input is ignored; Enter or the **Send** button submits.
- While waiting for a reply, the Send button is disabled and an animated typing indicator is shown.
- The message list auto-scrolls to the newest message.
- User and assistant bubbles are styled differently (right/blue vs left/white) with emoji avatars.

## Limitations

- Backend/AI logic is not part of this repository; the UI requires a service exposing `POST /chat`.
- No authentication or conversation persistence is implemented in this frontend.
- No automated unit tests are included; CI verifies lint, TypeScript, production build, and repository hygiene.

## Quality / CI

GitHub Actions CI (`.github/workflows/ci.yml`) runs on push/PR to `main`/`master`:

- `npm ci`
- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`
- Encoding/hygiene sanity check (required files present/non-empty, UTF-8/no BOM/no NUL/no `U+FFFD`, LF endings for tracked text files, no tracked `.env`/`.env.local`, no obvious secret patterns)

## License

MIT — see [LICENSE](./LICENSE).
