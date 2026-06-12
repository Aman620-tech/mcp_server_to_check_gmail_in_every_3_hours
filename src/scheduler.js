import 'dotenv/config';
import cron from 'node-cron';
import { fetchEmails, sendEmail } from './gmail.js';
import { generateEmailSummary } from './summarizer.js';

const SCHEDULE = process.env.CRON_SCHEDULE || '0 */3 * * *';
// const SCHEDULE =  '*/10 * * * *';
const RECIPIENT = process.env.SUMMARY_EMAIL_RECIPIENT;
const MAX = parseInt(process.env.MAX_EMAILS_TO_FETCH || '20');

async function runSummary() {
    console.log(`[${new Date().toISOString()}] Running digest...`);

    if (!RECIPIENT) {
        console.error('❌ Set SUMMARY_EMAIL_RECIPIENT in .env');
        return;
    }

    try {
        const emails = await fetchEmails(MAX, 'is:inbox', 3);
        const html = await generateEmailSummary(emails);
        const subject = `📬 Gmail Digest: ${emails.length} emails — ${new Date().toLocaleString()}`;

        await sendEmail(RECIPIENT, subject, html);
        console.log(`✅ Sent to ${RECIPIENT} (${emails.length} emails)`);
    } catch (err) {
        console.error('❌ Error:', err.message);
    }
}

console.log(`📅 Scheduler started — ${SCHEDULE}`);
console.log(`📧 Sending to: ${RECIPIENT || 'NOT SET'}\n`);

await runSummary();              // run immediately
cron.schedule(SCHEDULE, runSummary); // then every 3 hours