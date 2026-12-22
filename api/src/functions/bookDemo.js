const { app } = require("@azure/functions");
const nodemailer = require("nodemailer");

// Where demo requests are delivered. Override with the DEMO_TO_EMAIL app setting if needed.
const TO = process.env.DEMO_TO_EMAIL || "info@finvoizer.com";
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// Single-line, length-limited text (prevents header injection via CR/LF).
function line(v, max) {
  return String(v == null ? "" : v).replace(/[\r\n]+/g, " ").trim().slice(0, max);
}
function block(v, max) {
  return String(v == null ? "" : v).trim().slice(0, max);
}

let transporter;
function getTransporter() {
  if (transporter) return transporter;
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;
  const port = Number(SMTP_PORT) || 587;
  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465, // 587 uses STARTTLS
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  return transporter;
}

app.http("book-demo", {
  methods: ["POST"],
  authLevel: "anonymous",
  route: "book-demo",
  handler: async (request, context) => {
    let body;
    try {
      body = await request.json();
    } catch {
      return { status: 400, jsonBody: { error: "Invalid request." } };
    }

    // Honeypot: real users never fill this hidden field. Pretend success for bots.
    if (body && body.website) return { status: 200, jsonBody: { ok: true } };

    const data = {
      name: line(body.name, 200),
      email: line(body.email, 254),
      company: line(body.company, 200),
      title: line(body.title, 200),
      volume: line(body.volume, 50),
      process: line(body.process, 50),
      message: block(body.message, 5000),
    };

    if (!data.name || !data.company || !EMAIL_RE.test(data.email)) {
      return { status: 400, jsonBody: { error: "Name, a valid work email and company are required." } };
    }

    const mailer = getTransporter();
    if (!mailer) {
      context.error("SMTP is not configured (SMTP_HOST, SMTP_USER, SMTP_PASS).");
      return { status: 503, jsonBody: { error: "Email service is not configured." } };
    }

    const text = [
      "New demo request from finvoizer.com",
      "",
      `Name:            ${data.name}`,
      `Work email:      ${data.email}`,
      `Company:         ${data.company}`,
      `Job title:       ${data.title || "-"}`,
      `Monthly volume:  ${data.volume || "-"}`,
      `Current process: ${data.process || "-"}`,
      "",
      "Message:",
      data.message || "-",
    ].join("\n");

    try {
      await mailer.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: TO,
        replyTo: `"${data.name.replace(/"/g, "")}" <${data.email}>`,
        subject: `Demo request: ${data.company} (${data.name})`,
        text,
      });
    } catch (err) {
      context.error("Failed to send demo request email", err);
      return { status: 502, jsonBody: { error: "Could not send email." } };
    }

    return { status: 200, jsonBody: { ok: true } };
  },
});
