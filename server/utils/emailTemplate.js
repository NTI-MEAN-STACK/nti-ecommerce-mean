const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const emailTemplate = ({ name, title, message, otp, actionUrl, actionText }) => {
  const safeName = escapeHtml(name || 'there');
  const safeTitle = escapeHtml(title);
  const safeMessage = escapeHtml(message);

  return `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>${safeTitle}</title>
      </head>
      <body style="margin:0;padding:24px;background:#f1f5f9;font-family:Arial,sans-serif;color:#0f172a;">
        <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:12px;padding:28px;border:1px solid #e2e8f0;">
          <h2 style="margin:0 0 12px;color:#0284c7;">${safeTitle}</h2>
          <p style="margin:0 0 16px;font-size:15px;line-height:1.6;">
            Hello <strong>${safeName}</strong>,
          </p>
          <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#334155;">
            ${safeMessage}
          </p>
          ${
            otp
              ? `<div style="text-align:center;margin:24px 0;">
                  <span style="display:inline-block;padding:12px 28px;font-size:28px;font-weight:700;letter-spacing:6px;background:#f0f9ff;color:#0369a1;border:1px dashed #38bdf8;border-radius:8px;">
                    ${escapeHtml(otp)}
                  </span>
                </div>`
              : ''
          }
          ${
            actionUrl
              ? `<div style="text-align:center;margin:24px 0;">
                  <a href="${escapeHtml(actionUrl)}" style="display:inline-block;padding:12px 24px;background:#0284c7;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">
                    ${escapeHtml(actionText || 'Continue')}
                  </a>
                </div>
                <p style="font-size:12px;color:#64748b;word-break:break-all;">
                  Or copy this link: ${escapeHtml(actionUrl)}
                </p>`
              : ''
          }
          <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0 12px;" />
          <p style="margin:0;font-size:12px;color:#64748b;">
            This code/link expires in 10 minutes. If you did not request this, you can safely ignore this email.
          </p>
        </div>
      </body>
    </html>
  `;
};

module.exports = emailTemplate;
