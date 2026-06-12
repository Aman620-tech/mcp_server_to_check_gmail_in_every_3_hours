// // ── Generate AI summary + build HTML email ────────────────
// export async function generateEmailSummary(emails) {
//     if (emails.length === 0) {
//         return buildHtmlEmail([], '', new Date().toLocaleString());
//     }

//     let aiSummary = '';

//     // Call Anthropic API if key is available
//     if (process.env.ANTHROPIC_API_KEY) {
//         try {
//             aiSummary = await callAnthropicSummary(emails);
//         } catch (err) {
//             console.error('AI summary failed, continuing without it:', err.message);
//         }
//     }

//     return buildHtmlEmail(emails, aiSummary, new Date().toLocaleString());
// }

// // ── Anthropic API call ────────────────────────────────────
// async function callAnthropicSummary(emails) {
//     const emailList = emails
//         .map((e, i) => `${i + 1}. From: ${e.from}\n   Subject: ${e.subject}\n   Preview: ${e.snippet}`)
//         .join('\n\n');

//     const res = await fetch('https://api.anthropic.com/v1/messages', {
//         method: 'POST',
//         headers: {
//             'Content-Type': 'application/json',
//             'x-api-key': process.env.ANTHROPIC_API_KEY,
//             'anthropic-version': '2023-06-01',
//         },
//         body: JSON.stringify({
//             model: 'claude-sonnet-4-20250514',
//             max_tokens: 1000,
//             messages: [
//                 {
//                     role: 'user',
//                     content: `You are an email assistant. Summarize these ${emails.length} emails:

// ${emailList}

// Provide:
// 1. A 2-3 sentence overall summary
// 2. Any URGENT or ACTION REQUIRED items
// 3. Group by category (Work, Newsletter, Personal, etc.)

// Respond in clean HTML paragraphs only. Be concise.`,
//                 },
//             ],
//         }),
//     });

//     const data = await res.json();
//     return data.content?.[0]?.text || '';
// }

// // ── Build beautiful HTML email ────────────────────────────
// function buildHtmlEmail(emails, aiSummary, generatedAt) {
//     const unreadCount = emails.filter((e) => e.isUnread).length;

//     const emailRows = emails
//         .map(
//             (e) => `
//     <tr style="border-bottom:1px solid #f0f0f0;">
//       <td style="padding:12px 16px;vertical-align:top;width:40%;">
//         <div style="font-weight:${e.isUnread ? '700' : '400'};color:#1a1a2e;font-size:14px;">
//           ${escapeHtml(e.subject)}
//         </div>
//         <div style="font-size:12px;color:#666;margin-top:3px;">${escapeHtml(e.from)}</div>
//       </td>
//       <td style="padding:12px 16px;vertical-align:top;font-size:13px;color:#555;">
//         ${escapeHtml(e.snippet)}
//       </td>
//       <td style="padding:12px 16px;vertical-align:top;font-size:12px;color:#999;white-space:nowrap;">
//         ${formatDate(e.date)}
//         ${e.isUnread ? '<br><span style="color:#4f46e5;font-weight:600;font-size:11px;">● UNREAD</span>' : ''}
//       </td>
//     </tr>`
//         )
//         .join('');

//     return `<!DOCTYPE html>
// <html>
// <head><meta charset="UTF-8"></head>
// <body style="margin:0;padding:0;background:#f5f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
//   <div style="max-width:700px;margin:30px auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

//     <!-- Header -->
//     <div style="background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:32px 40px;color:white;">
//       <div style="font-size:12px;text-transform:uppercase;letter-spacing:2px;opacity:0.8;margin-bottom:8px;">Your 3-Hour Gmail Digest</div>
//       <div style="font-size:28px;font-weight:700;margin-bottom:6px;">📬 ${emails.length} Email${emails.length !== 1 ? 's' : ''}</div>
//       <div style="font-size:14px;opacity:0.85;">${unreadCount} unread · Generated ${generatedAt}</div>
//     </div>

//     <!-- AI Summary -->
//     <div style="padding:24px 40px;background:#f8f7ff;border-bottom:1px solid #ede9fe;">
//       <span style="background:#4f46e5;color:white;font-size:11px;font-weight:700;padding:3px 10px;border-radius:20px;text-transform:uppercase;letter-spacing:1px;">✦ AI Summary</span>
//       <div style="margin-top:12px;font-size:14px;color:#374151;line-height:1.7;">
//         ${aiSummary || (emails.length === 0
//             ? '🎉 No new emails in the last 3 hours. Inbox zero!'
//             : 'Add ANTHROPIC_API_KEY to .env for AI-powered summaries.')}
//       </div>
//     </div>

//     <!-- Email Table -->
//     ${emails.length > 0 ? `
//     <div>
//       <div style="padding:20px 40px 8px;font-size:13px;font-weight:600;color:#9ca3af;text-transform:uppercase;letter-spacing:1px;">Email Breakdown</div>
//       <table style="width:100%;border-collapse:collapse;">
//         <thead>
//           <tr style="background:#fafafa;border-bottom:2px solid #f0f0f0;">
//             <th style="padding:10px 16px;text-align:left;font-size:12px;color:#9ca3af;">Subject / From</th>
//             <th style="padding:10px 16px;text-align:left;font-size:12px;color:#9ca3af;">Preview</th>
//             <th style="padding:10px 16px;text-align:left;font-size:12px;color:#9ca3af;">Time</th>
//           </tr>
//         </thead>
//         <tbody>${emailRows}</tbody>
//       </table>
//     </div>` : ''}

//     <!-- Footer -->
//     <div style="padding:20px 40px;background:#fafafa;border-top:1px solid #f0f0f0;text-align:center;font-size:12px;color:#bbb;">
//       Sent by Gmail MCP Server · Next summary in ~3 hours
//     </div>
//   </div>
// </body>
// </html>`;
// }

// function escapeHtml(str) {
//     return (str || '')
//         .replace(/&/g, '&amp;')
//         .replace(/</g, '&lt;')
//         .replace(/>/g, '&gt;')
//         .replace(/"/g, '&quot;');
// }

// function formatDate(dateStr) {
//     try {
//         return new Date(dateStr).toLocaleString('en-US', {
//             month: 'short', day: 'numeric',
//             hour: '2-digit', minute: '2-digit'
//         });
//     } catch {
//         return dateStr;
//     }
// }

// ── Generate AI summary + build HTML email ────────────────
export async function generateEmailSummary(emails) {
    if (emails.length === 0) {
        return buildHtmlEmail([], '', new Date().toLocaleString());
    }

    let aiSummary = '';

    try {
        aiSummary = await callOllamaSummary(emails);
    } catch (err) {
        console.error('AI summary failed, continuing without it:', err.message);
    }

    return buildHtmlEmail(emails, aiSummary, new Date().toLocaleString());
}

// ── Ollama API call (local, free) ─────────────────────────
async function callOllamaSummary(emails) {
    const emailList = emails
        .map((e, i) => `${i + 1}. From: ${e.from}\n   Subject: ${e.subject}\n   Preview: ${e.snippet}`)
        .join('\n\n');

    const prompt = `You are an email assistant. Summarize these ${emails.length} emails:

${emailList}

Provide:
1. A 2-3 sentence overall summary
2. Any URGENT or ACTION REQUIRED items
3. Group by category (Work, Newsletter, Personal, etc.)

Respond in clean HTML paragraphs only. Be concise.`;

    const res = await fetch('http://localhost:11434/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            model: process.env.OLLAMA_MODEL || 'llama3.2',
            prompt,
            stream: false,
        }),
    });

    const data = await res.json();
    return data.response || '';
}

// ── Build beautiful HTML email ────────────────────────────
function buildHtmlEmail(emails, aiSummary, generatedAt) {
    const unreadCount = emails.filter((e) => e.isUnread).length;

    const emailRows = emails
        .map(
            (e) => `
    <tr style="border-bottom:1px solid #f0f0f0;">
      <td style="padding:12px 16px;vertical-align:top;width:40%;">
        <div style="font-weight:${e.isUnread ? '700' : '400'};color:#1a1a2e;font-size:14px;">
          ${escapeHtml(e.subject)}
        </div>
        <div style="font-size:12px;color:#666;margin-top:3px;">${escapeHtml(e.from)}</div>
      </td>
      <td style="padding:12px 16px;vertical-align:top;font-size:13px;color:#555;">
        ${escapeHtml(e.snippet)}
      </td>
      <td style="padding:12px 16px;vertical-align:top;font-size:12px;color:#999;white-space:nowrap;">
        ${formatDate(e.date)}
        ${e.isUnread ? '<br><span style="color:#4f46e5;font-weight:600;font-size:11px;">● UNREAD</span>' : ''}
      </td>
    </tr>`
        )
        .join('');

    return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f5f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:700px;margin:30px auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

    <!-- Header -->
    <div style="background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:32px 40px;color:white;">
      <div style="font-size:12px;text-transform:uppercase;letter-spacing:2px;opacity:0.8;margin-bottom:8px;">Your 3-Hour Gmail Digest</div>
      <div style="font-size:28px;font-weight:700;margin-bottom:6px;">📬 ${emails.length} Email${emails.length !== 1 ? 's' : ''}</div>
      <div style="font-size:14px;opacity:0.85;">${unreadCount} unread · Generated ${generatedAt}</div>
    </div>

    <!-- AI Summary -->
    <div style="padding:24px 40px;background:#f8f7ff;border-bottom:1px solid #ede9fe;">
      <span style="background:#4f46e5;color:white;font-size:11px;font-weight:700;padding:3px 10px;border-radius:20px;text-transform:uppercase;letter-spacing:1px;">✦ AI Summary (Ollama)</span>
      <div style="margin-top:12px;font-size:14px;color:#374151;line-height:1.7;">
        ${aiSummary || (emails.length === 0
            ? '🎉 No new emails in the last 3 hours. Inbox zero!'
            : 'Ollama not running — start it with: ollama serve')}
      </div>
    </div>

    <!-- Email Table -->
    ${emails.length > 0 ? `
    <div>
      <div style="padding:20px 40px 8px;font-size:13px;font-weight:600;color:#9ca3af;text-transform:uppercase;letter-spacing:1px;">Email Breakdown</div>
      <table style="width:100%;border-collapse:collapse;">
        <thead>
          <tr style="background:#fafafa;border-bottom:2px solid #f0f0f0;">
            <th style="padding:10px 16px;text-align:left;font-size:12px;color:#9ca3af;">Subject / From</th>
            <th style="padding:10px 16px;text-align:left;font-size:12px;color:#9ca3af;">Preview</th>
            <th style="padding:10px 16px;text-align:left;font-size:12px;color:#9ca3af;">Time</th>
          </tr>
        </thead>
        <tbody>${emailRows}</tbody>
      </table>
    </div>` : ''}

    <!-- Footer -->
    <div style="padding:20px 40px;background:#fafafa;border-top:1px solid #f0f0f0;text-align:center;font-size:12px;color:#bbb;">
      Sent by Gmail MCP Server · Next summary in ~3 hours
    </div>
  </div>
</body>
</html>`;
}

function escapeHtml(str) {
    return (str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function formatDate(dateStr) {
    try {
        return new Date(dateStr).toLocaleString('en-US', {
            month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    } catch {
        return dateStr;
    }
}