import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!env.smtp.host) return null;

  transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    auth: env.smtp.user && env.smtp.pass ? { user: env.smtp.user, pass: env.smtp.pass } : undefined
  });

  return transporter;
}

export async function sendEmail({ to, subject, text, html }) {
  const activeTransporter = getTransporter();
  if (!activeTransporter) {
    logger.info('Email skipped because SMTP is not configured', { to, subject });
    return { sent: false, reason: 'smtp-not-configured' };
  }

  const result = await activeTransporter.sendMail({
    from: env.smtp.from,
    to,
    subject,
    text,
    html
  });

  return { sent: true, messageId: result.messageId };
}
