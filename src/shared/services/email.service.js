import nodemailer from "nodemailer";

import { env } from "../../config/env.js";

// Create SMTP transporter
const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_PORT === 465,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

// Send email
const sendEmail = async ({ to, subject, html, text }) => {
  const info = await transporter.sendMail({
    from: env.EMAIL_FROM,
    to,
    subject,
    html,
    text,
  });

  return {
    messageId: info.messageId,
    accepted: info.accepted,
    rejected: info.rejected,
  };
};

// Verify SMTP connection
const verifyConnection = async () => {
  return transporter.verify();
};

const emailService = {
  sendEmail,
  verifyConnection,
};

export default emailService;
