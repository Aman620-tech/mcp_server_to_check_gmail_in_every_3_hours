import 'dotenv/config';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createOAuth2Client } from './gmail.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TOKEN_PATH = path.join(__dirname, '../tokens.json');

const SCOPES = [
    'https://www.googleapis.com/auth/gmail.readonly',
    'https://www.googleapis.com/auth/gmail.send',
];

const auth = createOAuth2Client();
const authUrl = auth.generateAuthUrl({ access_type: 'offline', scope: SCOPES, prompt: 'consent' });

console.log('\n🔐 Gmail MCP Setup\n');
console.log('Visit this URL to log in:\n');
console.log(authUrl + '\n');

// Try to open browser automatically
try {
    const { default: open } = await import('open');
    await open(authUrl);
} catch { /* ignore */ }

// Local server to catch the OAuth callback
const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost:3000');
    const code = url.searchParams.get('code');
    if (!code) { res.end('No code'); return; }

    try {
        const { tokens } = await auth.getToken(code);
        fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens, null, 2));

        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end('<h2 style="font-family:sans-serif;text-align:center;margin-top:80px;">✅ Done! You can close this tab.</h2>');

        console.log('\n✅ Authenticated!');
        console.log(`Tokens saved → ${TOKEN_PATH}`);

        if (tokens.refresh_token) {
            console.log(`\nAdd to .env:\nGOOGLE_REFRESH_TOKEN=${tokens.refresh_token}\n`);
        }

        server.close();
    } catch (err) {
        res.end('Error: ' + err.message);
    }
});

server.listen(3000, () => console.log('⏳ Waiting for Google login...'));