import nodemailer from "nodemailer";

function buildTransport() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

export async function sendContactEmail(payload) {
  const to = process.env.CONTACT_TO || process.env.SMTP_USER;
  const from = process.env.CONTACT_FROM || process.env.SMTP_USER;

  const subject = `[Inzo.Studio] ${payload.interest} — ${payload.name}`;
  const text = [
    `New contact form submission`,
    ``,
    `Service: ${payload.interest}`,
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    `Website: ${payload.websiteUrl || "(not provided)"}`,
    ``,
    `Project description:`,
    payload.description || "(not provided)",
  ].join("\n");

  const transport = buildTransport();
  if (!transport || !to) {
    console.log("[mail] SMTP not configured — contact logged only:\n", text);
    return { sent: false, logged: true };
  }

  await transport.sendMail({ from, to, subject, text });
  return { sent: true };
}
