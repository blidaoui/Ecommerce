const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

async function sendVerificationEmail(to, name, token) {
  const url = `${process.env.CLIENT_URL || "http://localhost:5173"}/verify-email?token=${token}`;
  await transporter.sendMail({
    from: `"ShopZone" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Verify your email — ShopZone",
    html: `
      <div style="font-family:Inter,sans-serif;max-width:520px;margin:0 auto;padding:2rem;background:#f8f9fb;border-radius:16px;">
        <div style="background:linear-gradient(135deg,#1a1a2e,#2d2b55);border-radius:12px;padding:2rem;text-align:center;margin-bottom:1.5rem;">
          <h1 style="color:#fff;margin:0;font-size:1.8rem;font-weight:800;letter-spacing:-0.03em;">Shop<span style="color:#6c63ff">Zone</span></h1>
        </div>
        <h2 style="color:#1a1a2e;font-weight:700;">Hi ${name}! 👋</h2>
        <p style="color:#6b7280;line-height:1.6;">Thanks for registering. Please verify your email address to activate your account.</p>
        <div style="text-align:center;margin:2rem 0;">
          <a href="${url}" style="background:#6c63ff;color:#fff;text-decoration:none;padding:0.85rem 2rem;border-radius:10px;font-weight:700;font-size:1rem;display:inline-block;">
            Verify Email
          </a>
        </div>
        <p style="color:#9ca3af;font-size:0.8rem;text-align:center;">This link expires in 24 hours. If you didn't register, ignore this email.</p>
        <p style="color:#d1d5db;font-size:0.75rem;text-align:center;margin-top:1rem;word-break:break-all;">${url}</p>
      </div>
    `,
  });
}

module.exports = { sendVerificationEmail };
