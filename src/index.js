import 'dotenv/config';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { fetchEmails, sendEmail } from './gmail.js';
import { generateEmailSummary } from './summarizer.js';

const server = new McpServer({
    name: 'gmail-mcp-server',
    version: '1.0.0',
});

// ── Tool 1: Fetch recent emails ───────────────────────────
server.tool(
    'fetch_emails',
    'Fetch recent emails from your Gmail inbox',
    {
        maxResults: z.number().optional().default(10),
        query: z.string().optional().default('is:inbox'),
        hoursBack: z.number().optional(),
    },
    async ({ maxResults, query, hoursBack }) => {
        try {
            const emails = await fetchEmails(maxResults, query, hoursBack);

            if (emails.length === 0) {
                return { content: [{ type: 'text', text: 'No emails found.' }] };
            }

            const text = emails
                .map((e, i) =>
                    `${i + 1}. [${e.isUnread ? 'UNREAD' : 'READ'}] ${e.subject}\n   From: ${e.from}\n   Date: ${e.date}\n   Preview: ${e.snippet}`
                )
                .join('\n\n');

            return { content: [{ type: 'text', text: `Found ${emails.length} emails:\n\n${text}` }] };
        } catch (err) {
            return { content: [{ type: 'text', text: `Error: ${err.message}` }], isError: true };
        }
    }
);

// ── Tool 2: Send summary now ──────────────────────────────
server.tool(
    'send_summary_now',
    'Send a Gmail digest summary email right now',
    {
        recipient: z.string().email().optional(),
        hoursBack: z.number().optional().default(3),
        maxEmails: z.number().optional().default(20),
    },
    async ({ recipient, hoursBack, maxEmails }) => {
        try {
            const to = recipient || process.env.SUMMARY_EMAIL_RECIPIENT;
            if (!to) {
                return { content: [{ type: 'text', text: 'Set SUMMARY_EMAIL_RECIPIENT in .env' }], isError: true };
            }

            const emails = await fetchEmails(maxEmails, 'is:inbox', hoursBack);
            const htmlBody = await generateEmailSummary(emails);
            const subject = `📬 Gmail Digest: ${emails.length} emails — ${new Date().toLocaleDateString()}`;

            await sendEmail(to, subject, htmlBody);

            return {
                content: [{ type: 'text', text: `✅ Summary sent to ${to}! (${emails.length} emails from last ${hoursBack}h)` }],
            };
        } catch (err) {
            return { content: [{ type: 'text', text: `Error: ${err.message}` }], isError: true };
        }
    }
);

// ── Tool 3: Search emails ─────────────────────────────────
server.tool(
    'search_emails',
    'Search Gmail with a query',
    {
        query: z.string(),
        maxResults: z.number().optional().default(5),
    },
    async ({ query, maxResults }) => {
        try {
            const emails = await fetchEmails(maxResults, query);
            if (emails.length === 0) {
                return { content: [{ type: 'text', text: `No emails found for: "${query}"` }] };
            }
            const text = emails
                .map((e, i) => `${i + 1}. ${e.subject}\n   From: ${e.from}\n   ${e.snippet}`)
                .join('\n\n');
            return { content: [{ type: 'text', text: `Results for "${query}":\n\n${text}` }] };
        } catch (err) {
            return { content: [{ type: 'text', text: `Error: ${err.message}` }], isError: true };
        }
    }
);

// ── Tool 4: Unread count ──────────────────────────────────
server.tool(
    'get_unread_count',
    'Get number of unread emails',
    {},
    async () => {
        try {
            const emails = await fetchEmails(50, 'is:unread is:inbox');
            return { content: [{ type: 'text', text: `You have ${emails.length} unread emails.` }] };
        } catch (err) {
            return { content: [{ type: 'text', text: `Error: ${err.message}` }], isError: true };
        }
    }
);

// ── Start server ──────────────────────────────────────────
const transport = new StdioServerTransport();
await server.connect(transport);
console.error('✅ Gmail MCP Server running...');