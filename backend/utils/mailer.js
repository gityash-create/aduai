const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // Gmail App Password (not your login password)
  },
});

async function sendApprovalEmail(toEmail, topic, approved) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return; // silent skip if not configured

  const subject = approved
    ? `✅ Your content "${topic}" is now in the library!`
    : `Your submission "${topic}" was not approved`;

  const html = approved
    ? `
      <div style="font-family:sans-serif;max-width:500px;margin:auto">
        <h2 style="color:#4F46E5">Great news! 🎉</h2>
        <p>Your submission <strong>"${topic}"</strong> has been <strong style="color:#16a34a">approved</strong> by our admin team.</p>
        <p>It is now live in the <strong>Community Library</strong> for educators worldwide to discover and use.</p>
        <a href="${process.env.NEXTAUTH_URL}/library"
           style="display:inline-block;background:#4F46E5;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;margin-top:16px">
          View in Library →
        </a>
        <p style="color:#9ca3af;font-size:12px;margin-top:24px">EduAI — AI Content Generator for Educators</p>
      </div>
    `
    : `
      <div style="font-family:sans-serif;max-width:500px;margin:auto">
        <h2 style="color:#ef4444">Submission Update</h2>
        <p>Unfortunately, your submission <strong>"${topic}"</strong> did not meet our quality standards for the public library.</p>
        <p>You are welcome to generate a new version and submit it again.</p>
        <a href="${process.env.NEXTAUTH_URL}/generate/diagram"
           style="display:inline-block;background:#4F46E5;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;margin-top:16px">
          Create New Content →
        </a>
        <p style="color:#9ca3af;font-size:12px;margin-top:24px">EduAI — AI Content Generator for Educators</p>
      </div>
    `;

  await transporter.sendMail({
    from: `"EduAI Platform" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject,
    html,
  });
}

module.exports = { sendApprovalEmail };
