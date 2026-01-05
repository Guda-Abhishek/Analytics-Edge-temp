import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ExcelJS from 'exceljs';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import nodemailer from 'nodemailer';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret_in_env';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// OTP storage (in-memory, for demo; use Redis in production)
const otpStorage = {};

// Nodemailer transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'chinnuabhishek123@gmail.com',
    pass: 'btyj ydbu fdln wvst'
  }
});

async function appendUserToExcel({ fullName, email, phone, passwordHash, createdAt }) {
  const workbook = new ExcelJS.Workbook();
  const filePath = path.join(__dirname, '..', 'users.xlsx');

  try {
    if (fs.existsSync(filePath) && fs.statSync(filePath).size > 0) {
      await workbook.xlsx.readFile(filePath);
    } else {
      const sheet = workbook.addWorksheet('Users');
      sheet.addRow(['Full Name', 'Email', 'Phone', 'PasswordHash', 'CreatedAt']);
    }
  } catch (err) {
    console.warn('Excel file unreadable, recreating...', err && err.message);
    const sheet = workbook.addWorksheet('Users');
    sheet.addRow(['Full Name', 'Email', 'Phone', 'PasswordHash', 'CreatedAt']);
  }

  const sheet = workbook.getWorksheet('Users') || workbook.addWorksheet('Users');
  sheet.addRow([fullName, email, phone || '', passwordHash, createdAt.toISOString()]);
  await workbook.xlsx.writeFile(filePath);
}

router.post('/register', async (req, res) => {
  try {
    const { fullName, email, phone, password } = req.body;
    if (!fullName || !email || !password) return res.status(400).json({ error: 'Full name, email and password required' });

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'Email already registered' });

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    const user = await User.create({ fullName, email, phone, passwordHash: hash });

    // append to Excel (safe)
    await appendUserToExcel({
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      passwordHash: user.passwordHash,
      createdAt: user.createdAt
    });

    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.json({ message: 'Registered', token, user: { id: user._id, fullName: user.fullName, email: user.email, phone: user.phone } });
  } catch (e) { console.error('Registration error:', e); res.status(500).json({ error: e.message }); }
});

router.post('/login', async (req, res) => {
  try {
    const { credential, password } = req.body;
    if (!credential || !password) return res.status(400).json({ error: 'Credential and password are required' });

    const query = credential.includes('@') ? { email: credential } : { phone: credential };
    const user = await User.findOne(query);
    if (!user) return res.status(400).json({ error: 'User not found' });

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(400).json({ error: 'Invalid password' });

    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ message: 'Login successful', token, user: { id: user._id, fullName: user.fullName, email: user.email, phone: user.phone } });
  } catch (e) { console.error('Login error:', e); res.status(500).json({ error: e.message }); }
});

// Forgot Password - Send OTP
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Email not registered' });

    const otp = Math.floor(100000 + Math.random() * 900000); // 6-digit OTP
    otpStorage[email] = otp;

    const mailOptions = {
      from: 'chinnuabhishek123@gmail.com',
      to: email,
      subject: 'Password Reset OTP',
      text: `Your OTP for password reset is: ${otp}`
    };

    await transporter.sendMail(mailOptions);
    res.json({ message: 'OTP sent to your email' });
  } catch (e) { console.error('Forgot password error:', e); res.status(500).json({ error: e.message }); }
});

// Verify OTP
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ error: 'Email and OTP are required' });

    if (otpStorage[email] && otpStorage[email] == otp) {
      delete otpStorage[email]; // OTP used
      res.json({ message: 'OTP verified' });
    } else {
      res.status(400).json({ error: 'Invalid OTP' });
    }
  } catch (e) { console.error('Verify OTP error:', e); res.status(500).json({ error: e.message }); }
});

// Reset Password
router.post('/reset-password', async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    if (!email || !newPassword) return res.status(400).json({ error: 'Email and new password are required' });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'User not found' });

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(newPassword, salt);
    user.passwordHash = hash;
    await user.save();

    res.json({ message: 'Password reset successful' });
  } catch (e) { console.error('Reset password error:', e); res.status(500).json({ error: e.message }); }
});

// Admin Login
router.post('/admin-login', async (req, res) => {
  try {
    const { name, password } = req.body;
    if (!name || !password) return res.status(400).json({ error: 'Name and password are required' });

    const admins = {
      'ammu': 'ammu',
      'abhishek': 'abhishek',
      'anji': 'anji',
      'aish': 'aish',
      'ravi': 'ravi'
    };

    if (admins[name] && admins[name] === password) {
      const token = jwt.sign({ name, role: 'admin' }, JWT_SECRET, { expiresIn: '7d' });
      res.json({ message: 'Admin login successful', token, user: { name, role: 'admin' } });
    } else {
      res.status(400).json({ error: 'Invalid admin credentials' });
    }
  } catch (e) { console.error('Admin login error:', e); res.status(500).json({ error: e.message }); }
});

export default router;
