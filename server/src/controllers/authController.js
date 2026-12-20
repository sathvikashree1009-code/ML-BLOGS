const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { sendEmail, isEmailConfigured } = require('../utils/email');

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const OTP_MAX_ATTEMPTS = 5;
const RESET_TTL_MS = 15 * 60 * 1000; // 15 minutes
const PASSWORD_MIN = 6;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

const signToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const normalizeEmail = (value) => String(value || '').trim().toLowerCase();

const hashOtp = (otp, email) =>
  crypto
    .createHash('sha256')
    .update(`${otp}:${email}:${process.env.OTP_PEPPER || process.env.JWT_SECRET || 'mlblogs'}`)
    .digest('hex');

const hashToken = (token) => crypto.createHash('sha256').update(String(token)).digest('hex');

const generateOtp = () => String(crypto.randomInt(0, 1000000)).padStart(6, '0');

const clientUrl = () => (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim().replace(/\/$/, '');

// Local/testing fallback when no email provider is configured.
// Explicitly opt in with DEV_EMAIL_FALLBACK=true — never enabled on a live deployment by accident.
const devEmailFallback = () => process.env.DEV_EMAIL_FALLBACK === 'true';

const escapeHtml = (value) =>
  String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  fullName: user.fullName,
  username: user.username,
  email: user.email,
  role: user.role,
  skillLevel: user.skillLevel,
  isVerified: user.isVerified === true,
  avatar: user.avatar || '',
  bio: user.bio || '',
  contact: user.contact || '',
  location: user.location || '',
  linkedin: user.linkedin || '',
  githubUsername: user.githubUsername || '',
  website: user.website || '',
});

const otpEmailHtml = (name, otp) => `
<div style="font-family:Inter,Arial,sans-serif;background:#FAF7F5;padding:32px 16px;">
  <div style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #EADFD9;border-radius:16px;overflow:hidden;">
    <div style="background:#722F45;padding:22px 28px;color:#ffffff;">
      <div style="font-size:20px;font-weight:700;letter-spacing:0.3px;">ML Blogs</div>
      <div style="font-size:12px;color:#F4C2C2;margin-top:2px;">Machine-learning blogging for developers</div>
    </div>
    <div style="padding:28px;">
      <h1 style="font-family:Georgia,'Times New Roman',serif;color:#28242A;font-size:22px;margin:0 0 10px;">Verify your email</h1>
      <p style="color:#77717A;font-size:14px;line-height:1.65;margin:0 0 20px;">Hi ${escapeHtml(name || 'there')}, welcome to ML Blogs! Enter this 6-digit code to activate your account:</p>
      <div style="text-align:center;background:#FAF7F5;border:1px dashed #F4C2C2;border-radius:12px;padding:18px;font-size:32px;letter-spacing:10px;font-weight:700;color:#722F45;">${otp}</div>
      <p style="color:#77717A;font-size:13px;line-height:1.65;margin:20px 0 0;">This code expires in <strong style="color:#722F45;">5 minutes</strong>. If you didn't create an ML Blogs account, you can ignore this email.</p>
    </div>
    <div style="padding:14px 28px;background:#FAF7F5;color:#77717A;font-size:11px;border-top:1px solid #EADFD9;">For your security, never share this code with anyone.</div>
  </div>
</div>`;

const resetEmailHtml = (name, resetUrl) => `
<div style="font-family:Inter,Arial,sans-serif;background:#FAF7F5;padding:32px 16px;">
  <div style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #EADFD9;border-radius:16px;overflow:hidden;">
    <div style="background:#722F45;padding:22px 28px;color:#ffffff;">
      <div style="font-size:20px;font-weight:700;letter-spacing:0.3px;">ML Blogs</div>
      <div style="font-size:12px;color:#F4C2C2;margin-top:2px;">Machine-learning blogging for developers</div>
    </div>
    <div style="padding:28px;">
      <h1 style="font-family:Georgia,'Times New Roman',serif;color:#28242A;font-size:22px;margin:0 0 10px;">Reset your password</h1>
      <p style="color:#77717A;font-size:14px;line-height:1.65;margin:0 0 20px;">Hi ${escapeHtml(name || 'there')}, we received a request to reset your ML Blogs password. Click the button below to choose a new one:</p>
      <div style="text-align:center;margin:24px 0;">
        <a href="${resetUrl}" style="display:inline-block;background:#722F45;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:12px 26px;border-radius:10px;">Reset password</a>
      </div>
      <p style="color:#77717A;font-size:13px;line-height:1.65;margin:0 0 8px;">This link expires in <strong style="color:#722F45;">15 minutes</strong> and can only be used once.</p>
      <p style="color:#77717A;font-size:12px;line-height:1.6;margin:0;word-break:break-all;">If the button doesn't work, copy this link into your browser:<br /><a href="${resetUrl}" style="color:#722F45;">${resetUrl}</a></p>
      <p style="color:#77717A;font-size:13px;line-height:1.65;margin:20px 0 0;">If you didn't request this, you can safely ignore this email — your password won't change.</p>
    </div>
    <div style="padding:14px 28px;background:#FAF7F5;color:#77717A;font-size:11px;border-top:1px solid #EADFD9;">ML Blogs will never ask you for your password.</div>
  </div>
</div>`;

const sendOtpEmail = (to, name, otp) =>
  sendEmail({
    to,
    subject: `Your ML Blogs verification code: ${otp}`,
    text: `Your ML Blogs verification code is ${otp}. It expires in 5 minutes. Never share this code with anyone.`,
    html: otpEmailHtml(name, otp),
  });

const sendResetEmail = (to, name, resetUrl) =>
  sendEmail({
    to,
    subject: 'Reset your ML Blogs password',
    text: `Reset your ML Blogs password (valid for 15 minutes, single use): ${resetUrl}`,
    html: resetEmailHtml(name, resetUrl),
  });

/* ------------------------------------------------------------------ */
/* POST /api/auth/register                                             */
/* Creates an UNVERIFIED account and emails a 6-digit OTP.             */
/* ------------------------------------------------------------------ */
exports.register = async (req, res, next) => {
  try {
    const fullName = String(req.body.fullName || req.body.name || '').trim();
    const email = normalizeEmail(req.body.email);
    const username = String(req.body.username || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const confirmPassword = req.body.confirmPassword;

    if (!fullName || !email || !username || !password) {
      return res.status(400).json({ message: 'Full name, email, username and password are required.' });
    }
    if (fullName.length < 2 || fullName.length > 80) {
      return res.status(400).json({ message: 'Please enter your full name (2–80 characters).' });
    }
    if (!EMAIL_RE.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (!USERNAME_RE.test(username)) {
      return res.status(400).json({
        message: 'Username must be 3–20 characters and can only contain letters, numbers and underscores.',
      });
    }
    if (password.length < PASSWORD_MIN) {
      return res.status(400).json({ message: `Password must be at least ${PASSWORD_MIN} characters long.` });
    }
    if (password.length > 128) {
      return res.status(400).json({ message: 'Password must be 128 characters or fewer.' });
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match.' });
    }

    const existingEmail = await User.findOne({ email }).select('+password');
    if (existingEmail) {
      return res.status(409).json({
        message: 'An account with this email already exists. Please log in.',
        code: 'EMAIL_EXISTS',
      });
    }

    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      return res.status(409).json({
        message: 'This username is already taken. Please choose another one.',
        code: 'USERNAME_TAKEN',
      });
    }

    const otp = generateOtp();
    const now = Date.now();
    const user = new User({
      name: fullName,
      fullName,
      email,
      username,
      password,
      role: 'user',
      isVerified: false,
      verificationRequired: true,
      verifyOtpHash: hashOtp(otp, email),
      verifyOtpExpiry: new Date(now + OTP_TTL_MS),
      verifyOtpAttempts: 0,
      verifyOtpLastSentAt: new Date(now),
    });
    await user.save();

    if (!isEmailConfigured()) {
      if (devEmailFallback()) {
        console.log(`[EMAIL-DEV] Verification OTP for ${email}: ${otp} (valid 5 minutes)`);
        return res.status(201).json({
          requiresVerification: true,
          email,
          emailSent: false,
          devOtp: otp,
          message: 'Email service is not configured yet. Use the development code shown below to verify your account.',
        });
      }
      await User.deleteOne({ _id: user._id });
      return res.status(503).json({
        message: 'Email service is not configured on the server yet. Please add email credentials and try again.',
        code: 'EMAIL_NOT_CONFIGURED',
      });
    }

    try {
      await sendOtpEmail(email, fullName, otp);
    } catch (err) {
      console.error('register email error:', err.message);
      // Roll back so the user can retry registration once the mail problem is fixed.
      await User.deleteOne({ _id: user._id });
      return res.status(502).json({
        message: 'We could not send the verification email right now. Please try again shortly.',
        code: 'EMAIL_SEND_FAILED',
      });
    }

    return res.status(201).json({
      requiresVerification: true,
      email,
      emailSent: true,
      message: `We sent a 6-digit verification code to ${email}. It expires in 5 minutes.`,
    });
  } catch (err) {
    if (err && err.code === 11000) {
      const field = Object.keys(err.keyPattern || {})[0] || 'email';
      return res.status(409).json({
        message: field === 'username' ? 'This username is already taken.' : 'An account with this email already exists.',
        code: field === 'username' ? 'USERNAME_TAKEN' : 'EMAIL_EXISTS',
      });
    }
    next(err);
  }
};

/* ------------------------------------------------------------------ */
/* POST /api/auth/verify-otp   { email, otp }                          */
/* ------------------------------------------------------------------ */
exports.verifyOtp = async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body.email);
    const otp = String(req.body.otp || '').trim();

    if (!email || !EMAIL_RE.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({ message: 'Please enter the 6-digit code sent to your email.' });
    }

    const user = await User.findOne({ email }).select(
      '+password +verifyOtpHash +verifyOtpExpiry +verifyOtpAttempts +verifyOtpLastSentAt'
    );
    if (!user) {
      return res.status(400).json({
        message: 'Invalid or expired verification code. Please request a new code.',
        code: 'OTP_INVALID',
      });
    }
    if (user.isVerified) {
      return res.json({
        message: 'This email is already verified. You can log in.',
        alreadyVerified: true,
      });
    }
    if (!user.verifyOtpHash || !user.verifyOtpExpiry) {
      return res.status(400).json({
        message: 'No active verification code found. Please request a new code.',
        code: 'OTP_MISSING',
      });
    }
    if (user.verifyOtpExpiry.getTime() <= Date.now()) {
      return res.status(400).json({
        message: 'This verification code has expired. Please request a new code.',
        code: 'OTP_EXPIRED',
      });
    }
    if ((user.verifyOtpAttempts || 0) >= OTP_MAX_ATTEMPTS) {
      return res.status(429).json({
        message: 'Too many incorrect attempts. Please request a new code.',
        code: 'OTP_LOCKED',
        attemptsRemaining: 0,
      });
    }

    if (user.verifyOtpHash !== hashOtp(otp, email)) {
      user.verifyOtpAttempts = (user.verifyOtpAttempts || 0) + 1;
      await user.save();
      const remaining = Math.max(0, OTP_MAX_ATTEMPTS - user.verifyOtpAttempts);
      if (remaining === 0) {
        return res.status(400).json({
          message: 'Incorrect code. Too many failed attempts — please request a new code.',
          code: 'OTP_LOCKED',
          attemptsRemaining: 0,
        });
      }
      return res.status(400).json({
        message: `Incorrect code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`,
        code: 'OTP_INVALID',
        attemptsRemaining: remaining,
      });
    }

    user.isVerified = true;
    user.verifyOtpHash = undefined;
    user.verifyOtpExpiry = undefined;
    user.verifyOtpAttempts = 0;
    user.verifyOtpLastSentAt = undefined;
    await user.save();

    return res.json({
      message: 'Email verified successfully.',
      token: signToken(user),
      user: publicUser(user),
    });
  } catch (err) {
    next(err);
  }
};

/* ------------------------------------------------------------------ */
/* POST /api/auth/resend-otp   { email }                               */
/* ------------------------------------------------------------------ */
exports.resendOtp = async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body.email);
    if (!email || !EMAIL_RE.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }

    const user = await User.findOne({ email }).select(
      '+password +verifyOtpHash +verifyOtpExpiry +verifyOtpAttempts +verifyOtpLastSentAt'
    );
    if (!user) {
      return res.status(404).json({ message: 'No account was found with this email address.' });
    }
    if (user.isVerified) {
      return res.status(400).json({ message: 'This email is already verified. Please log in.', code: 'ALREADY_VERIFIED' });
    }

    const now = Date.now();
    if (user.verifyOtpLastSentAt) {
      const elapsed = now - new Date(user.verifyOtpLastSentAt).getTime();
      if (elapsed < OTP_RESEND_COOLDOWN_MS) {
        const retryAfter = Math.max(1, Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000));
        return res.status(429).json({
          message: `Please wait ${retryAfter} second${retryAfter === 1 ? '' : 's'} before requesting a new code.`,
          code: 'RESEND_COOLDOWN',
          retryAfter,
        });
      }
    }

    const otp = generateOtp();
    const otpHash = hashOtp(otp, email);

    if (!isEmailConfigured()) {
      if (!devEmailFallback()) {
        return res.status(503).json({
          message: 'Email service is not configured on the server yet. Please try again later.',
          code: 'EMAIL_NOT_CONFIGURED',
        });
      }
      user.verifyOtpHash = otpHash;
      user.verifyOtpExpiry = new Date(now + OTP_TTL_MS);
      user.verifyOtpAttempts = 0;
      user.verifyOtpLastSentAt = new Date(now);
      await user.save();
      console.log(`[EMAIL-DEV] Resent verification OTP for ${email}: ${otp} (valid 5 minutes)`);
      return res.json({
        message: 'A new verification code has been generated. It expires in 5 minutes.',
        emailSent: false,
        devOtp: otp,
      });
    }

    try {
      await sendOtpEmail(email, user.fullName || user.name, otp);
    } catch (err) {
      console.error('resendOtp email error:', err.message);
      return res.status(502).json({
        message: 'We could not send the verification email right now. Please try again shortly.',
        code: 'EMAIL_SEND_FAILED',
      });
    }

    user.verifyOtpHash = otpHash;
    user.verifyOtpExpiry = new Date(now + OTP_TTL_MS);
    user.verifyOtpAttempts = 0;
    user.verifyOtpLastSentAt = new Date(now);
    await user.save();

    return res.json({
      message: `A new 6-digit verification code has been sent to ${email}.`,
      emailSent: true,
    });
  } catch (err) {
    next(err);
  }
};

/* ------------------------------------------------------------------ */
/* POST /api/auth/login   { email (or username), password }            */
/* ------------------------------------------------------------------ */
exports.login = async (req, res, next) => {
  try {
    const identifier = String(req.body.email || req.body.identifier || req.body.emailOrUsername || '')
      .trim()
      .toLowerCase();
    const password = String(req.body.password || '');

    if (!identifier || !password) {
      return res.status(400).json({ message: 'Email/username and password are required.' });
    }

    const user = await User.findOne({ $or: [{ email: identifier }, { username: identifier }] }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email/username or password.' });
    }
    if (user.role === 'banned') {
      return res.status(403).json({ message: 'Your account has been banned.' });
    }
    if (user.verificationRequired && !user.isVerified) {
      return res.status(403).json({
        message: 'Please verify your email before logging in. Enter the 6-digit code we sent you or request a new one.',
        code: 'EMAIL_NOT_VERIFIED',
        unverified: true,
        email: user.email,
      });
    }

    return res.json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
};

exports.me = async (req, res) => {
  res.json({ user: publicUser(req.user) });
};

/* ------------------------------------------------------------------ */
/* PUT /api/auth/me   (profile completion)                             */
/* ------------------------------------------------------------------ */
exports.updateProfile = async (req, res, next) => {
  try {
    const fields = ['name', 'fullName', 'bio', 'avatar', 'githubUsername', 'linkedin', 'website', 'location', 'contact'];
    const update = {};
    for (const key of fields) {
      if (req.body[key] !== undefined) {
        update[key] = typeof req.body[key] === 'string' ? req.body[key].trim() : req.body[key];
      }
    }
    if (update.name === '') delete update.name; // name is required on the schema

    if (req.body.username !== undefined && String(req.body.username).trim() !== '') {
      const newUsername = String(req.body.username).trim().toLowerCase();
      if (!USERNAME_RE.test(newUsername)) {
        return res.status(400).json({
          message: 'Username must be 3–20 characters and can only contain letters, numbers and underscores.',
        });
      }
      const taken = await User.findOne({ username: newUsername, _id: { $ne: req.user._id } });
      if (taken) return res.status(409).json({ message: 'Username already taken.' });
      update.username = newUsername;
    }

    const user = await User.findByIdAndUpdate(req.user._id, { $set: update }, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ message: 'User not found.' });
    return res.json({ user: publicUser(user) });
  } catch (err) {
    if (err && err.code === 11000) return res.status(409).json({ message: 'Username already taken.' });
    next(err);
  }
};

/* ------------------------------------------------------------------ */
/* POST /api/auth/forgot-password   { email }                          */
/* Always returns a generic message so account existence is not leaked.*/
/* ------------------------------------------------------------------ */
exports.forgotPassword = async (req, res, next) => {
  const generic = 'If an account with that email exists, a password reset link has been sent. The link expires in 15 minutes.';
  try {
    const email = normalizeEmail(req.body.email);
    if (!email || !EMAIL_RE.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.json({ message: generic });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    // Overwriting the hash invalidates any previously issued reset link.
    user.resetPasswordTokenHash = hashToken(rawToken);
    user.resetPasswordExpiry = new Date(Date.now() + RESET_TTL_MS);
    await user.save();

    const resetUrl = `${clientUrl()}/reset-password?token=${rawToken}`;

    if (!isEmailConfigured()) {
      console.log(`[EMAIL-DEV] Password reset link for ${email}: ${resetUrl} (valid 15 minutes)`);
      if (devEmailFallback()) {
        return res.json({
          message: 'Email service is not configured yet. Use the development reset link below (valid for 15 minutes).',
          emailSent: false,
          devResetUrl: resetUrl,
        });
      }
      return res.json({ message: generic });
    }

    try {
      await sendResetEmail(email, user.fullName || user.name, resetUrl);
    } catch (err) {
      console.error('forgotPassword email error:', err.message);
      user.resetPasswordTokenHash = undefined;
      user.resetPasswordExpiry = undefined;
      await user.save();
      return res.status(502).json({ message: 'Email service is temporarily unavailable. Please try again later.' });
    }

    return res.json({ message: generic, emailSent: true });
  } catch (err) {
    next(err);
  }
};

/* ------------------------------------------------------------------ */
/* POST /api/auth/reset-password   { token, password }                 */
/* Reset links are single-use (hash cleared after success).            */
/* ------------------------------------------------------------------ */
exports.resetPassword = async (req, res, next) => {
  try {
    const token = String(req.body.token || '').trim();
    const password = String(req.body.password || '');
    const confirmPassword = req.body.confirmPassword;

    if (!token) {
      return res.status(400).json({ message: 'Reset token is missing. Please use the link from your email.' });
    }
    if (password.length < PASSWORD_MIN) {
      return res.status(400).json({ message: `Password must be at least ${PASSWORD_MIN} characters long.` });
    }
    if (password.length > 128) {
      return res.status(400).json({ message: 'Password must be 128 characters or fewer.' });
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match.' });
    }

    const user = await User.findOne({
      resetPasswordTokenHash: hashToken(token),
      resetPasswordExpiry: { $gt: new Date() },
    }).select('+password');

    if (!user) {
      return res.status(400).json({
        message: 'This reset link is invalid or has expired. Please request a new one.',
        code: 'RESET_TOKEN_INVALID',
      });
    }

    user.password = password; // hashed by the pre-save hook
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpiry = undefined;
    await user.save();

    return res.json({ message: 'Password reset successfully. You can now log in with your new password.' });
  } catch (err) {
    next(err);
  }
};
