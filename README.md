# 📬 Gmail MCP Server (Free, Local Ollama Edition)

A Node.js MCP (Model Context Protocol) server that connects Claude to your Gmail — fetching emails, searching, and sending free AI-powered digest summaries on a schedule, using a local Ollama model (no API key needed).

---

## Features

- Read Inbox — fetch recent emails (subject, sender, preview, unread status)
- Search Gmail — using Gmail search syntax
- Unread Count — check how many unread emails you have
- Send Summary Now — manually trigger a digest email
- Auto Digest — scheduled summary email (default every 10 minutes)
- AI Summary — powered by local Ollama, free and offline

---

## Project Structure
gmail-mcp-server/

├── src/

│   ├── index.js        - MCP server (Claude tools)

│   ├── gmail.js         - Gmail API client

│   ├── summarizer.js    - Ollama AI summary + HTML email builder

│   ├── scheduler.js     - Auto digest scheduler

│   └── setup.js         - One-time Google OAuth login

├── .env.example

├── .gitignore

├── package.json

└── README.md


---

## Setup Guide

### 1. Install dependencies

```bash
npm install
```

### 2. Set up Google Cloud credentials

1. Go to console.cloud.google.com
2. Create a new project
3. Enable Gmail API (APIs and Services -> Library)
4. Configure OAuth consent screen -> User Type: External
5. Under Audience (or OAuth consent screen) -> add yourself as a Test User
6. Go to Credentials -> Create Credentials -> OAuth client ID
   - Application type: Web application
   - Authorized redirect URI: http://localhost:3000/oauth2callback
7. Copy the Client ID and Client Secret

### 3. Configure environment

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Fill in your `.env`:

```env
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_REDIRECT_URI=http://localhost:3000/oauth2callback
GOOGLE_REFRESH_TOKEN=
SUMMARY_EMAIL_RECIPIENT=your@gmail.com
MAX_EMAILS_TO_FETCH=20
OLLAMA_MODEL=llama3.2
CRON_SCHEDULE=*/10 * * * *
```

### 4. Install Ollama (free, local AI)

Download from ollama.com/download, then run:

```bash
ollama pull llama3.2
```

### 5. Authenticate with Google (one-time)

```bash
node src/setup.js
```

- Browser opens -> log in with your Gmail
- If you see "Google hasn't verified this app", click Advanced -> Go to Gamil MCP (unsafe) -> Allow
- Terminal prints your GOOGLE_REFRESH_TOKEN
- Copy it into the GOOGLE_REFRESH_TOKEN field in your .env

---

## Running

### Start MCP server (for Claude Desktop)

```bash
node src/index.js
```

### Start auto-digest scheduler (separate terminal)

```bash
node src/scheduler.js
```

This runs immediately on start, then repeats based on CRON_SCHEDULE.

---

## Connect to Claude Desktop

Edit your Claude Desktop config file:

- Mac: `~/Library/Application Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "gmail": {
      "command": "node",
      "args": ["C:/ABSOLUTE/PATH/TO/gmail-mcp-server/src/index.js"]
    }
  }
}
```

Restart Claude Desktop. Gmail tools should now appear.

---

## Available Tools

| Say to Claude | Tool Used |
|---|---|
| "Check my inbox" | fetch_emails |
| "How many unread emails?" | get_unread_count |
| "Search emails from Amazon" | search_emails |
| "Send me a summary now" | send_summary_now |

---

## Customizing the Schedule

Edit CRON_SCHEDULE in your `.env`:

```env
*/10 * * * *      # every 10 minutes
0 */3 * * *       # every 3 hours
0 8 * * *         # daily at 8am
0 8,17 * * *      # daily at 8am and 5pm
```

---

## Security Notes

`.env` and `tokens.json` contain secrets and should never be committed to git. Both are already covered in `.gitignore`.

---

## Cost

This setup is completely free. The Gmail API has no cost for this usage level, and Ollama runs locally with no API key or per-request charges.

---

## Troubleshooting

**invalid_grant error during setup:**
- Delete `tokens.json` and run `node src/setup.js` again
- Complete the browser login quickly without delay
- Make sure your system clock is set to automatic/synced time

**Access blocked / 403 access_denied:**
- Go to Google Cloud Console -> Audience (or OAuth consent screen)
- Add your Gmail address under Test Users
- Try the login again

---

## License

MIT

