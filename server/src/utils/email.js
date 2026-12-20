const axios = require('axios');
const nodemailer = require('nodemailer');

class EmailNotConfiguredError extends Error {
  constructor() {
    super('Email service is not configured');
    this.code = 'EMAIL_NOT_CONFIGURED';
  }
}

const getEmailProvider = () => {
  if (process.env.RESEND_API_KEY) return 'resend';
  if (process.env.BREVO_API_KEY) return 'brevo';
  if (process.env.SMTP_HOST) return 'smtp';
  return null;
};

const isEmailConfigured = () => Boolean(getEmailProvider());

const parseFrom = (raw) => {
  const fallback = 'ML Blogs <onboarding@resend.dev>';
  const value = (raw || fallback).trim();
  const match = /^(.*?)\s*<([^>]+)>$/.exec(value);
  if (match) return { name: match[1].trim() || 'ML Blogs', email: match[2].trim() };
  return { name: 'ML Blogs', email: value };
};

/**
 * Sends an email through the first configured provider:
 *   1. Resend HTTP API   (RESEND_API_KEY)        - works over HTTPS, best for Render free tier
 *   2. Brevo HTTP API    (BREVO_API_KEY)         - works over HTTPS
 *   3. SMTP via nodemailer (SMTP_HOST, SMTP_USER, SMTP_PASS, SMTP_PORT)
 * Throws EmailNotConfiguredError when none is configured.
 */
const sendEmail = async ({ to, subject, html, text }) => {
  const provider = getEmailProvider();
  if (!provider) throw new EmailNotConfiguredError();

  const fromRaw = process.env.EMAIL_FROM || process.env.SMTP_FROM || 'ML Blogs <onboarding@resend.dev>';
  const from = parseFrom(fromRaw);

  if (provider === 'resend') {
    try {
      await axios.post(
        'https://api.resend.com/emails',
        { from: from.name ? `${from.name} <${from.email}>` : from.email, to: [to], subject, html, text },
        {
          headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
          timeout: 15000,
        }
      );
      return true;
    } catch (err) {
      const detail = err.response?.data?.message || err.response?.data?.error || err.message;
      throw new Error(`Resend email failed: ${detail}`);
    }
  }

  if (provider === 'brevo') {
    try {
      await axios.post(
        'https://api.brevo.com/v3/smtp/email',
        { sender: { name: from.name, email: from.email }, to: [{ email: to }], subject, htmlContent: html, textContent: text },
        {
          headers: { 'api-key': process.env.BREVO_API_KEY, 'Content-Type': 'application/json' },
          timeout: 15000,
        }
      );
      return true;
    } catch (err) {
      const detail = err.response?.data?.message || err.message;
      throw new Error(`Brevo email failed: ${detail}`);
    }
  }

  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465;
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
  });

  try {
    await transporter.sendMail({ from: fromRaw, to, subject, html, text });
    return true;
  } catch (err) {
    throw new Error(`SMTP email failed: ${err.message}`);
  }
};

module.exports = { sendEmail, isEmailConfigured, getEmailProvider, EmailNotConfiguredError };
