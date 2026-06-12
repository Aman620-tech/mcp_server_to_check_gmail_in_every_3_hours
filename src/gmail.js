import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TOKEN_PATH = path.join(__dirname, '../tokens.json');

// ── Create OAuth2 client ──────────────────────────────────
export function createOAuth2Client() {
    return new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/oauth2callback'
    );
}

// ── Get authenticated client ──────────────────────────────
export function getAuthenticatedClient() {
    const auth = createOAuth2Client();

    // Try .env first, then tokens.json
    let refreshToken = process.env.GOOGLE_REFRESH_TOKEN;

    if (!refreshToken && fs.existsSync(TOKEN_PATH)) {
        const tokens = JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf-8'));
        refreshToken = tokens.refresh_token;
    }

    if (!refreshToken) {
        throw new Error('No refresh token. Run: node src/setup.js');
    }

    auth.setCredentials({ refresh_token: refreshToken });
    return auth;
}

// ── Fetch emails from Gmail ───────────────────────────────
export async function fetchEmails(maxResults = 20, query = 'is:inbox', hoursBack = null) {
    const auth = getAuthenticatedClient();
    const gmail = google.gmail({ version: 'v1', auth });

    // Add time filter if hoursBack provided
    let finalQuery = query;
    if (hoursBack) {
        const since = new Date(Date.now() - hoursBack * 60 * 60 * 1000);
        const dateStr = since.toISOString().split('T')[0].replace(/-/g, '/');
        finalQuery = `${query} after:${dateStr}`;
    }

    // List messages
    const listRes = await gmail.users.messages.list({
        userId: 'me',
        maxResults,
        q: finalQuery,
    });

    const messages = listRes.data.messages || [];
    if (messages.length === 0) return [];

    // Fetch details for each message
    const emails = [];

    for (const msg of messages) {
        const detail = await gmail.users.messages.get({
            userId: 'me',
            id: msg.id,
            format: 'full',
        });

        const headers = detail.data.payload?.headers || [];
        const getHeader = (name) =>
            headers.find((h) => h.name?.toLowerCase() === name.toLowerCase())?.value || '';

        const isUnread = (detail.data.labelIds || []).includes('UNREAD');

        // Extract plain text body
        let body = '';
        const payload = detail.data.payload;

        if (payload?.body?.data) {
            body = Buffer.from(payload.body.data, 'base64').toString('utf-8');
        } else if (payload?.parts) {
            for (const part of payload.parts) {
                if (part.mimeType === 'text/plain' && part.body?.data) {
                    body = Buffer.from(part.body.data, 'base64').toString('utf-8');
                    break;
                }
            }
        }

        body = body.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().substring(0, 500);

        emails.push({
            id: msg.id,
            subject: getHeader('subject') || '(no subject)',
            from: getHeader('from'),
            date: getHeader('date'),
            snippet: detail.data.snippet || '',
            body,
            isUnread,
        });
    }

    return emails;
}

// ── Send email via Gmail ──────────────────────────────────
// export async function sendEmail(to, subject, htmlBody) {
export async function sendEmail(to, subject, htmlBody) {
    let to1 = "pandeyaman997@gmail.com"
    const auth = getAuthenticatedClient();
    const gmail = google.gmail({ version: 'v1', auth });

    const profile = await gmail.users.getProfile({ userId: 'me' });
    const from = profile.data.emailAddress;

    const rawMessage = [
        `From: ${from}`,
        // `To: ${to}`,
        `To: ${to1}`,
        `Subject: ${subject}`,
        `MIME-Version: 1.0`,
        `Content-Type: text/html; charset=utf-8`,
        ``,
        htmlBody,
    ].join('\n');

    const encoded = Buffer.from(rawMessage)
        .toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

    await gmail.users.messages.send({
        userId: 'me',
        requestBody: { raw: encoded },
    });
}