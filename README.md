# ✦ Nebula AI

A polished, responsive AI chat workspace inspired by modern AI products, with a few extra ideas of my own.

## What makes it different

- Clean conversational UI with responsive mobile layout
- Persistent conversation history using localStorage
- New conversation + clear history controls
- Markdown and code-block rendering
- One-click chat export
- Light/dark theme
- Prompt starter cards for faster interaction
- API health indicator with demo mode
- Secure server-side OpenAI API integration (API key is never placed in frontend code)

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript
- Node.js + Express
- OpenAI Responses API
- LocalStorage

## Run locally

```bash
npm install
cp .env.example .env
```

Add your API key to `.env`:

```env
OPENAI_API_KEY=your_api_key_here
PORT=3000
```

Then:

```bash
npm start
```

Open `http://localhost:3000`.

## Architecture

Browser → Express API → OpenAI Responses API

The browser never receives the secret API key. The server handles the AI request.

## Project idea

The goal was not to make another basic ChatGPT clone. I wanted to experiment with what a focused AI workspace could feel like when conversation history, export, prompt starters, responsive UI and API-state feedback are treated as first-class product features.

## Future improvements

- Streaming responses
- Authentication
- Cloud database for synced conversations
- File upload + RAG
- Voice input/output
- AI-generated conversation titles
- Tool calling and agent workflows

## Security note

Never commit `.env` or API keys to GitHub. The `.gitignore` file excludes `.env` by default.
